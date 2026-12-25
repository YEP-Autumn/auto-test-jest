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
 *                          +--------+                   +--------+
 *  StreamPort.A <=> PortD--|        |--PortA <=> PortA--|        |
 *                          |  DUTA  |                   |  DUTB  |--PortD <=> StreamPort.B
 *  StreamPort.C <=> PortB--|        |                   |        |
 *                          +--------+                   +--------+
 *
 * DUTA 将 NNI 口 PortA 出方向报文镜像到 PortB，StreamPort.C 抓取镜像报文。
 *
 * VPWS flex-vlan-range-group stacking VLAN AC：
 * - raw vlan group 1 覆盖用户 VLAN 10-30；
 * - AC 入口压入 stacking VLAN 200，对端 AC 出口弹出。
 *
 * 用户侧报文 MAC 地址首字节为 0x00、第二个字节非 0，避免抓包解码时把 MPLS
 * 栈底后的内层以太网头误判为 PW 控制字。
 */
test("VPWS flex-vlan-range-group stacking VLAN AC 使用镜像抓包验证 NNI 出方向压入 stacking VLAN", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "raw vlan group 1 flex-vlan 10-30",
    `interface ${Port.A}`,
    "no switchport",
    "label-switching",
    "ip address 8.8.8.1/24",
    "enable-ldp",
    "exit",
    `interface ${Port.D}`,
    "switchport mode trunk",
    "mpls-l2-circuit v1 flex-vlan-range-group 1 stacking-vlan 200",
    "exit",
    "interface loopback0",
    "ip address 192.168.10.10/32",
    "exit",
    "router rip",
    "network 0.0.0.0/0",
    "exit",
    "router ldp",
    "router-id 192.168.10.10",
    "targeted-peer 192.168.11.10",
    "exit",
    "mpls l2-circuit v1 200 192.168.11.10 tagged",
    "end",
  ]);

  testHelper.ExecConfigDutB([
    "configure terminal",
    "raw vlan group 1 flex-vlan 10-30",
    `interface ${Port.A}`,
    "no switchport",
    "label-switching",
    "ip address 8.8.8.2/24",
    "enable-ldp",
    "exit",
    `interface ${Port.D}`,
    "switchport mode trunk",
    "mpls-l2-circuit v1 flex-vlan-range-group 1 stacking-vlan 200",
    "exit",
    "interface loopback0",
    "ip address 192.168.11.10/32",
    "exit",
    "router rip",
    "network 0.0.0.0/0",
    "exit",
    "router ldp",
    "router-id 192.168.11.10",
    "targeted-peer 192.168.10.10",
    "exit",
    "mpls l2-circuit v1 200 192.168.10.10 tagged",
    "end",
  ]);

  testHelper.ReadyCheckDutA("show ldp session", "OPERATIONAL", 180_000);
  testHelper.ReadyCheckDutB("show ldp session", "OPERATIONAL", 180_000);
  testHelper.ReadyCheckDutB(
    "show mpls vc-table",
    new RegExp("200.*?192.168.10.10.*?Active"),
    180_000,
  );

  testHelper.ExecRetMatchDutA(`show running-config interface ${Port.D}`, [
    "mpls-l2-circuit v1 flex-vlan-range-group 1 stacking-vlan 200",
  ]);
  testHelper.ExecRetMatchDutB(`show running-config interface ${Port.D}`, [
    "mpls-l2-circuit v1 flex-vlan-range-group 1 stacking-vlan 200",
  ]);

  /** DUTA：将 NNI 口 PortA 出方向镜像到 PortB，供 StreamPort.C 抓取 */
  testHelper.ExecConfigDutA([
    "configure terminal",
    `monitor session 1 destination interface ${Port.B}`,
    `monitor session 1 source interface ${Port.A} tx`,
    "end",
  ]);

  /** 用户 VLAN 10：镜像口 C 验证 NNI 出方向压入 stacking VLAN 200 */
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
      .setVLAN({ vlan: 10, type: 0x0800 })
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
      .setVLAN({ vlan: 200, type: 0x8100 })
      .setVLAN({ vlan: 10, type: 0x0800 })
      .setIPv4({ src: "1.1.1.1", dst: "2.2.2.2" }),
    expected_count: 10,
    exact_layer_types: [FieldType.VLAN],
  });

  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: new PacketBuilder()
      .setEthernet({
        dst: "00:11:22:33:44:55",
        src: "00:aa:bb:cc:dd:ee",
        type: 0x8100,
      })
      .setVLAN({ vlan: 10, type: 0x0800 })
      .setIPv4({ src: "1.1.1.1", dst: "2.2.2.2" }),
    expected_count: 10,
    exact_layer_types: [FieldType.VLAN],
  });

  /** 用户 VLAN 20 */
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
      .setVLAN({ vlan: 20, type: 0x0800 })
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
      .setVLAN({ vlan: 200, type: 0x8100 })
      .setVLAN({ vlan: 20, type: 0x0800 })
      .setIPv4({ src: "1.1.1.1", dst: "2.2.2.2" }),
    expected_count: 10,
    exact_layer_types: [FieldType.VLAN],
  });

  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: new PacketBuilder()
      .setEthernet({
        dst: "00:11:22:33:44:55",
        src: "00:aa:bb:cc:dd:ee",
        type: 0x8100,
      })
      .setVLAN({ vlan: 20, type: 0x0800 })
      .setIPv4({ src: "1.1.1.1", dst: "2.2.2.2" }),
    expected_count: 10,
    exact_layer_types: [FieldType.VLAN],
  });

  /** 用户 VLAN 30 */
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
      .setVLAN({ vlan: 30, type: 0x0800 })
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
      .setVLAN({ vlan: 200, type: 0x8100 })
      .setVLAN({ vlan: 30, type: 0x0800 })
      .setIPv4({ src: "1.1.1.1", dst: "2.2.2.2" }),
    expected_count: 10,
    exact_layer_types: [FieldType.VLAN],
  });

  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: new PacketBuilder()
      .setEthernet({
        dst: "00:11:22:33:44:55",
        src: "00:aa:bb:cc:dd:ee",
        type: 0x8100,
      })
      .setVLAN({ vlan: 30, type: 0x0800 })
      .setIPv4({ src: "1.1.1.1", dst: "2.2.2.2" }),
    expected_count: 10,
    exact_layer_types: [FieldType.VLAN],
  });

  /** 范围外 VLAN 40 不应匹配 AC，也不应被 VPWS 转发 */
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
      .setVLAN({ vlan: 40, type: 0x0800 })
      .setIPv4({ src: "1.1.1.1", dst: "2.2.2.2" }),
    transmit_param: {
      mode: TransmitMode.STEP,
      param: { step_count: 10 },
    },
  });

  /** NNI 出方向不应出现范围外 VLAN 的 PW 封装报文 */
  testHelper.addPktChecker({
    port: StreamPort.C,
    packet: new PacketBuilder()
      .setEthernet({ type: 0x8847 })
      .setMPLS({ s: 1 })
      .setVLAN({ vlan: 200, type: 0x8100 })
      .setVLAN({ vlan: 40, type: 0x0800 })
      .setIPv4({ src: "1.1.1.1", dst: "2.2.2.2" }),
    expected_count: 0,
    exact_layer_types: [FieldType.VLAN],
  });

  /** 对端出口同样不应收到范围外 VLAN 报文 */
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: new PacketBuilder()
      .setEthernet({
        dst: "00:11:22:33:44:55",
        src: "00:aa:bb:cc:dd:ee",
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
    "switchport",
    "disable-ldp",
    "exit",
    `interface ${Port.D}`,
    "no mpls-l2-circuit v1 flex-vlan-range-group 1 stacking-vlan 200",
    "switchport mode access",
    "exit",
    "no raw vlan group 1",
    "no interface loopback 0",
    "no router rip",
    "no router ldp",
    "no mpls l2-circuit v1",
    "end",
  ]);

  testHelper.CleanConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "switchport",
    "disable-ldp",
    "exit",
    `interface ${Port.D}`,
    "no mpls-l2-circuit v1 flex-vlan-range-group 1 stacking-vlan 200",
    "switchport mode access",
    "exit",
    "no raw vlan group 1",
    "no interface loopback 0",
    "no router rip",
    "no router ldp",
    "no mpls l2-circuit v1",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
