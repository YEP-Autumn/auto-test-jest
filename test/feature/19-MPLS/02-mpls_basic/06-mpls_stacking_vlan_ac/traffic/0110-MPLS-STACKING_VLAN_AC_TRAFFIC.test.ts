import {
  FieldType,
  LinkConstraint,
  PacketBuilder,
  Port,
  StreamPort,
  TestHelper,
  TransmitMode,
} from "@/utils";

jest.setTimeout(1000 * 60 * 10);
let testHelper: TestHelper;

beforeAll(async () => {
  testHelper = await new TestHelper(
    LinkConstraint.two_devices_topo_links_type_3,
  ).init();
});

afterAll(async () => {
  if (testHelper) {
    await testHelper.destroy();
  }
});

/**
 *
 *                          +--------+                   +--------+
 *                          |        |--PortA <=> PortA--|        |
 *  StreamPort.A <=> PortD--|  DUTA  |                   |  DUTB  |--PortD <=> StreamPort.B
 *  StreamPort.C <=> PortB--|        |                   |        |
 *                          +--------+                   +--------+
 *
 * flex-vlan-range-group stacking VLAN AC + PW control-word：
 * - raw vlan group 1 覆盖用户 VLAN 10-30；
 * - 两端 vpls-peer 均配置 tagged control-word；
 * - AC 入口压入 stacking VLAN 200，对端 AC 出口弹出；
 * - DUTA 将 NNI 口 PortA 出方向报文镜像到 PortB，StreamPort.C 抓取镜像报文，
 *   验证 MPLS 栈底后携带 4B 控制字。
 *
 * 用户侧报文 MAC 地址首字节为 0x00、第二个字节非 0，避免抓包解码时把 MPLS
 * 栈底后的内层以太网头误判为 PW 控制字。
 */
test("flex-vlan-range-group stacking VLAN AC 配置 control-word 后 PW 携带控制字并转发范围内用户 VLAN 报文", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "raw vlan group 1 flex-vlan 10-30",
    `interface ${Port.A}`,
    "no switchport",
    "label-switching",
    "ip address 11.11.9.1/24",
    "enable-ldp",
    "exit",
    `interface ${Port.D}`,
    "switchport mode trunk",
    "mpls-vpls v1 flex-vlan-range-group 1 stacking-vlan 200",
    "exit",
    "interface loopback0",
    "ip address 11.11.1.1/32",
    "exit",
    "mpls vpls v1 100",
    "vpls-peer 11.11.4.4 tagged control-word",
    "exit",
    "router rip",
    "network 11.11.0.0/16",
    "exit",
    "router ldp",
    "router-id 11.11.1.1",
    "targeted-peer 11.11.4.4",
    "transport-address 11.11.1.1",
    "end",
  ]);

  testHelper.ExecConfigDutB([
    "configure terminal",
    "raw vlan group 1 flex-vlan 10-30",
    `interface ${Port.A}`,
    "no switchport",
    "label-switching",
    "ip address 11.11.9.2/24",
    "enable-ldp",
    "exit",
    `interface ${Port.D}`,
    "switchport mode trunk",
    "mpls-vpls v1 flex-vlan-range-group 1 stacking-vlan 200",
    "exit",
    "interface loopback0",
    "ip address 11.11.4.4/32",
    "exit",
    "mpls vpls v1 100",
    "vpls-peer 11.11.1.1 tagged control-word",
    "exit",
    "router rip",
    "network 11.11.0.0/16",
    "exit",
    "router ldp",
    "router-id 11.11.4.4",
    "targeted-peer 11.11.1.1",
    "transport-address 11.11.4.4",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    "show ldp session",
    new RegExp("11.11.4.4.*?OPERATIONAL"),
    180 * 1000,
  );
  testHelper.ReadyCheckDutB(
    "show ldp session",
    new RegExp("11.11.1.1.*?OPERATIONAL"),
    180 * 1000,
  );
  testHelper.ReadyCheckDutA(
    "show mpls vpls detail",
    new RegExp("11.11.4.4\\s+TAG(?:GED)?\\s+\\S+\\s+Enable"),
    180 * 1000,
  );
  testHelper.ReadyCheckDutB(
    "show mpls vpls detail",
    new RegExp("11.11.1.1\\s+TAG(?:GED)?\\s+\\S+\\s+Enable"),
    180 * 1000,
  );

  testHelper.ExecRetMatchDutA(`show running-config interface ${Port.D}`, [
    "mpls-vpls v1 flex-vlan-range-group 1 stacking-vlan 200",
  ]);
  testHelper.ExecRetMatchDutB(`show running-config interface ${Port.D}`, [
    "mpls-vpls v1 flex-vlan-range-group 1 stacking-vlan 200",
  ]);

  /** DUTA：将 NNI 口 PortA 出方向镜像到 PortB，供 StreamPort.C 抓取 */
  testHelper.ExecConfigDutA([
    "configure terminal",
    `monitor session 1 destination interface ${Port.B}`,
    `monitor session 1 source interface ${Port.A} tx`,
    "end",
  ]);

  /** 范围边界和中间值：10、20、30 均应携带控制字并经 stacking VLAN 200 转发 */
  for (const vlan of [10, 20, 30]) {
    testHelper.ReadyCheckDutA("show ldp vpls", new RegExp("Up"), 180_000);
    testHelper.ReadyCheckDutB("show ldp vpls", new RegExp("Up"), 180_000);

    testHelper.startCapture(StreamPort.C);
    testHelper.startCapture(StreamPort.B);
    testHelper.addPktSender({
      port: StreamPort.A,
      packet: new PacketBuilder()
        .setEthernet({
          dst: "00:11:22:33:44:55",
          src: "00:aa:bb:cc:dd:ee",
          type: 0x8100,
        })
        .setVLAN({ vlan, type: 0x0800 })
        .setIPv4({ src: "1.1.1.1", dst: "2.2.2.2" }),
      transmit_param: {
        mode: TransmitMode.STEP,
        param: { step_count: 10 },
      },
    });

    /** NNI 出方向：MPLS 栈底后携带 4B 控制字，再压入 stacking VLAN 200 */
    testHelper.addPktChecker({
      port: StreamPort.C,
      packet: new PacketBuilder()
        .setEthernet({ type: 0x8847 })
        .setMPLS({ s: 1 })
        .setControlWord()
        .setVLAN({ vlan: 200, type: 0x8100 })
        .setVLAN({ vlan, type: 0x0800 })
        .setIPv4({ src: "1.1.1.1", dst: "2.2.2.2" }),
      expected_count: 10,
      exact_layer_types: [FieldType.VLAN, FieldType.ControlWord],
    });

    testHelper.addPktChecker({
      port: StreamPort.B,
      packet: new PacketBuilder()
        .setEthernet({
          dst: "00:11:22:33:44:55",
          src: "00:aa:bb:cc:dd:ee",
          type: 0x8100,
        })
        .setVLAN({ vlan, type: 0x0800 })
        .setIPv4({ src: "1.1.1.1", dst: "2.2.2.2" }),
      expected_count: 10,
      exact_layer_types: [FieldType.VLAN],
    });
  }

  /** 反向流量验证 DUTB 入口压入、DUTA 出口弹出 */
  testHelper.startCapture(StreamPort.A);
  testHelper.addPktSender({
    port: StreamPort.B,
    packet: new PacketBuilder()
      .setEthernet({
        dst: "00:00:02:00:00:ee",
        src: "00:00:b0:0b:00:66",
        type: 0x8100,
      })
      .setVLAN({ vlan: 20, type: 0x0800 })
      .setIPv4({ src: "2.2.2.2", dst: "1.1.1.1" }),
    transmit_param: {
      mode: TransmitMode.STEP,
      param: { step_count: 10 },
    },
  });
  testHelper.addPktChecker({
    port: StreamPort.A,
    packet: new PacketBuilder()
      .setEthernet({
        dst: "00:00:02:00:00:ee",
        src: "00:00:b0:0b:00:66",
        type: 0x8100,
      })
      .setVLAN({ vlan: 20, type: 0x0800 })
      .setIPv4({ src: "2.2.2.2", dst: "1.1.1.1" }),
    expected_count: 10,
    exact_layer_types: [FieldType.VLAN],
  });

  /** 范围外 VLAN 40 不应匹配 AC，也不应被 VPLS 转发 */
  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet: new PacketBuilder()
      .setEthernet({
        dst: "00:00:01:00:00:ee",
        src: "00:00:a0:0a:00:66",
        type: 0x8100,
      })
      .setVLAN({ vlan: 40, type: 0x0800 })
      .setIPv4({ src: "1.1.1.1", dst: "2.2.2.2" }),
    transmit_param: {
      mode: TransmitMode.STEP,
      param: { step_count: 10 },
    },
  });
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: new PacketBuilder()
      .setEthernet({
        dst: "00:00:01:00:00:ee",
        src: "00:00:a0:0a:00:66",
        type: 0x8100,
      })
      .setVLAN({ vlan: 40, type: 0x0800 })
      .setIPv4({ src: "1.1.1.1", dst: "2.2.2.2" }),
    expected_count: 0,
    exact_layer_types: [FieldType.VLAN],
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no monitor session 1",
    `interface ${Port.A}`,
    "disable-ldp",
    "switchport",
    "exit",
    `interface ${Port.D}`,
    "no mpls-vpls v1 flex-vlan-range-group 1 stacking-vlan 200",
    "switchport mode access",
    "exit",
    "no raw vlan group 1",
    "no interface loopback 0",
    "no mpls vpls v1",
    "no router rip",
    "no router ldp",
    "end",
  ]);

  testHelper.CleanConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "disable-ldp",
    "switchport",
    "exit",
    `interface ${Port.D}`,
    "no mpls-vpls v1 flex-vlan-range-group 1 stacking-vlan 200",
    "switchport mode access",
    "exit",
    "no raw vlan group 1",
    "no interface loopback 0",
    "no mpls vpls v1",
    "no router rip",
    "no router ldp",
    "end",
  ]);

  await testHelper.startTest();

  expect(testHelper.result()).toBeTruthy();
});
