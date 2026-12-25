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
 * 同一 AC 接口多用户 VLAN + PW control-word：
 * - 用户 VLAN 互不相同：100、200、300；
 * - stacking VLAN 可复用：100/200 使用 400，300 使用 500；
 * - 两端 vpls-peer 均配置 tagged control-word；
 * - DUTA 将 NNI 口 PortA 出方向报文镜像到 PortB，StreamPort.C 抓取镜像报文，
 *   验证 MPLS 栈底后携带 4B 控制字。
 *
 * 用户侧报文 MAC 地址首字节为 0x00、第二个字节非 0，避免抓包解码时把 MPLS
 * 栈底后的内层以太网头误判为 PW 控制字。
 */
test("VPLS stacking VLAN AC 配置 control-word 后同一接口多用户 VLAN 均可携带控制字并正常转发", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "label-switching",
    "ip address 11.11.9.1/24",
    "enable-ldp",
    "exit",
    `interface ${Port.D}`,
    "switchport mode trunk",
    "mpls-vpls v1 vlan 100 stacking-vlan 400",
    "mpls-vpls v1 vlan 200 stacking-vlan 400",
    "mpls-vpls v1 vlan 300 stacking-vlan 500",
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
    `interface ${Port.A}`,
    "no switchport",
    "label-switching",
    "ip address 11.11.9.2/24",
    "enable-ldp",
    "exit",
    `interface ${Port.D}`,
    "switchport mode trunk",
    "mpls-vpls v1 vlan 100 stacking-vlan 400",
    "mpls-vpls v1 vlan 200 stacking-vlan 400",
    "mpls-vpls v1 vlan 300 stacking-vlan 500",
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
  testHelper.ReadyCheckDutA("show ldp vpls", new RegExp("Up"), 180 * 1000);
  testHelper.ReadyCheckDutB("show ldp vpls", new RegExp("Up"), 180 * 1000);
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
    "mpls-vpls v1 vlan 100 stacking-vlan 400",
    "mpls-vpls v1 vlan 200 stacking-vlan 400",
    "mpls-vpls v1 vlan 300 stacking-vlan 500",
  ]);
  testHelper.ExecRetMatchDutB(`show running-config interface ${Port.D}`, [
    "mpls-vpls v1 vlan 100 stacking-vlan 400",
    "mpls-vpls v1 vlan 200 stacking-vlan 400",
    "mpls-vpls v1 vlan 300 stacking-vlan 500",
  ]);

  /** DUTA：将 NNI 口 PortA 出方向镜像到 PortB，供 StreamPort.C 抓取 */
  testHelper.ExecConfigDutA([
    "configure terminal",
    `monitor session 1 destination interface ${Port.B}`,
    `monitor session 1 source interface ${Port.A} tx`,
    "end",
  ]);

  /** 用户 VLAN 100：入口压入 stacking VLAN 400，NNI 带控制字，对端出口弹出 */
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
      .setVLAN({ vlan: 100, type: 0x0800 })
      .setIPv4({ src: "1.1.1.1", dst: "2.2.2.2" }),
    transmit_param: {
      mode: TransmitMode.STEP,
      param: { step_count: 10 },
    },
  });
  testHelper.addPktChecker({
    port: StreamPort.C,
    packet: new PacketBuilder()
      .setEthernet({ type: 0x8847 })
      .setMPLS({ s: 1 })
      .setControlWord()
      .setVLAN({ vlan: 400, type: 0x8100 })
      .setVLAN({ vlan: 100, type: 0x0800 })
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
      .setVLAN({ vlan: 100, type: 0x0800 })
      .setIPv4({ src: "1.1.1.1", dst: "2.2.2.2" }),
    expected_count: 10,
    exact_layer_types: [FieldType.VLAN],
  });

  testHelper.startCapture(StreamPort.A);
  testHelper.addPktSender({
    port: StreamPort.B,
    packet: new PacketBuilder()
      .setEthernet({
        dst: "00:00:01:00:00:ee",
        src: "00:00:a0:0a:00:66",
        type: 0x8100,
      })
      .setVLAN({ vlan: 100, type: 0x0800 })
      .setIPv4({ src: "1.1.1.1", dst: "2.2.2.2" }),
    transmit_param: {
      mode: TransmitMode.STEP,
      param: { step_count: 10 },
    },
  });
  testHelper.addPktChecker({
    port: StreamPort.A,
    packet: new PacketBuilder()
      .setEthernet({
        dst: "00:00:01:00:00:ee",
        src: "00:00:a0:0a:00:66",
        type: 0x8100,
      })
      .setVLAN({ vlan: 100, type: 0x0800 })
      .setIPv4({ src: "1.1.1.1", dst: "2.2.2.2" }),
    expected_count: 10,
    exact_layer_types: [FieldType.VLAN],
  });

  /** 用户 VLAN 200：与 VLAN 100 复用 stacking VLAN 400 */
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
      .setVLAN({ vlan: 200, type: 0x0800 })
      .setIPv4({ src: "1.1.1.1", dst: "2.2.2.2" }),
    transmit_param: {
      mode: TransmitMode.STEP,
      param: { step_count: 10 },
    },
  });
  testHelper.addPktChecker({
    port: StreamPort.C,
    packet: new PacketBuilder()
      .setEthernet({ type: 0x8847 })
      .setMPLS({ s: 1 })
      .setControlWord()
      .setVLAN({ vlan: 400, type: 0x8100 })
      .setVLAN({ vlan: 200, type: 0x0800 })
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
      .setVLAN({ vlan: 200, type: 0x0800 })
      .setIPv4({ src: "1.1.1.1", dst: "2.2.2.2" }),
    expected_count: 10,
    exact_layer_types: [FieldType.VLAN],
  });

  testHelper.startCapture(StreamPort.A);
  testHelper.addPktSender({
    port: StreamPort.B,
    packet: new PacketBuilder()
      .setEthernet({
        dst: "00:00:01:00:00:ee",
        src: "00:00:a0:0a:00:66",
        type: 0x8100,
      })
      .setVLAN({ vlan: 200, type: 0x0800 })
      .setIPv4({ src: "1.1.1.1", dst: "2.2.2.2" }),
    transmit_param: {
      mode: TransmitMode.STEP,
      param: { step_count: 10 },
    },
  });
  testHelper.addPktChecker({
    port: StreamPort.A,
    packet: new PacketBuilder()
      .setEthernet({
        dst: "00:00:01:00:00:ee",
        src: "00:00:a0:0a:00:66",
        type: 0x8100,
      })
      .setVLAN({ vlan: 200, type: 0x0800 })
      .setIPv4({ src: "1.1.1.1", dst: "2.2.2.2" }),
    expected_count: 10,
    exact_layer_types: [FieldType.VLAN],
  });

  /** 用户 VLAN 300：使用独立的 stacking VLAN 500 */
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
      .setVLAN({ vlan: 300, type: 0x0800 })
      .setIPv4({ src: "1.1.1.1", dst: "2.2.2.2" }),
    transmit_param: {
      mode: TransmitMode.STEP,
      param: { step_count: 10 },
    },
  });
  testHelper.addPktChecker({
    port: StreamPort.C,
    packet: new PacketBuilder()
      .setEthernet({ type: 0x8847 })
      .setMPLS({ s: 1 })
      .setControlWord()
      .setVLAN({ vlan: 500, type: 0x8100 })
      .setVLAN({ vlan: 300, type: 0x0800 })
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
      .setVLAN({ vlan: 300, type: 0x0800 })
      .setIPv4({ src: "1.1.1.1", dst: "2.2.2.2" }),
    expected_count: 10,
    exact_layer_types: [FieldType.VLAN],
  });

  testHelper.startCapture(StreamPort.A);
  testHelper.addPktSender({
    port: StreamPort.B,
    packet: new PacketBuilder()
      .setEthernet({
        dst: "00:00:01:00:00:ee",
        src: "00:00:a0:0a:00:66",
        type: 0x8100,
      })
      .setVLAN({ vlan: 300, type: 0x0800 })
      .setIPv4({ src: "1.1.1.1", dst: "2.2.2.2" }),
    transmit_param: {
      mode: TransmitMode.STEP,
      param: { step_count: 10 },
    },
  });
  testHelper.addPktChecker({
    port: StreamPort.A,
    packet: new PacketBuilder()
      .setEthernet({
        dst: "00:00:01:00:00:ee",
        src: "00:00:a0:0a:00:66",
        type: 0x8100,
      })
      .setVLAN({ vlan: 300, type: 0x0800 })
      .setIPv4({ src: "1.1.1.1", dst: "2.2.2.2" }),
    expected_count: 10,
    exact_layer_types: [FieldType.VLAN],
  });

  /** 未配置 AC 的用户 VLAN 600 不应被 VPLS 转发 */
  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet: new PacketBuilder()
      .setEthernet({
        dst: "00:00:01:00:00:ee",
        src: "00:00:a0:0a:00:66",
        type: 0x8100,
      })
      .setVLAN({ vlan: 600, type: 0x0800 })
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
      .setVLAN({ vlan: 600, type: 0x0800 })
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
    "no mpls-vpls v1 vlan 100 stacking-vlan 400",
    "no mpls-vpls v1 vlan 200 stacking-vlan 400",
    "no mpls-vpls v1 vlan 300 stacking-vlan 500",
    "switchport mode access",
    "exit",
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
    "no mpls-vpls v1 vlan 100 stacking-vlan 400",
    "no mpls-vpls v1 vlan 200 stacking-vlan 400",
    "no mpls-vpls v1 vlan 300 stacking-vlan 500",
    "switchport mode access",
    "exit",
    "no interface loopback 0",
    "no mpls vpls v1",
    "no router rip",
    "no router ldp",
    "end",
  ]);

  await testHelper.startTest();

  expect(testHelper.result()).toBeTruthy();
});
