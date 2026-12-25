import {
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
 *                          +--------+
 *  StreamPort.A <=> PortD--|        |                    +--------+
 *                          |  DUTA  | --PortA <=> PortA--|  DUTB  |--PortD <=> StreamPort.B
 *  StreamPort.C <=> PortB--|        |                    +--------+
 *                          +--------+
 */
test("支持在开启了vlan-translate功能的接口上配置vlan 类型mpls-vpws ac", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "label-switching",
    "ip address 8.8.8.1/24",
    "enable-ldp",
    "exit",
    `interface ${Port.D}`,
    "switchport mode trunk",
    "mpls-l2-circuit t1 vlan 2",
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
    "mpls l2-circuit t1 200 192.168.11.10 raw",
    "end",
  ]);

  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "label-switching",
    "ip address 8.8.8.2/24",
    "enable-ldp",
    "exit",
    `interface ${Port.D}`,
    "mpls-l2-circuit t1 ethernet",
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
    "mpls l2-circuit t1 200 192.168.10.10 raw",
    "end",
  ]);

  /** 配置 vlan-translate */
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 2-500",
    "ethernet evc 1",
    "dot1q mapped-vlan 333",
    "exit",
    "ethernet evc 2",
    "dot1q mapped-vlan 444",
    "exit",
    "vlan mapping table vm",
    "raw-vlan 123 evc 1",
    "raw-vlan 100 200 evc 2",
    "exit",
    `interface ${Port.D}`,
    "switchport trunk vlan-translation",
    "switchport trunk vlan-translation mapping table vm",
    "switchport trunk allowed vlan add 333,444",
    "exit",
    `interface ${Port.B}`,
    "switchport mode trunk",
    "switchport trunk allowed vlan add 333,444",
    "end",
  ]);

  testHelper.ReadyCheckDutB(
    "show mpls vc-table",
    new RegExp("Active"),
    180_000,
  );

  /**
   * StreamPort.A 发送vlan tag 2的报文, StreamPort.B 可以收到
   * StreamPort.A 发送vlan tag 123的报文, StreamPort.C 可以收到vlan tag为333的报文
   * StreamPort.A 发送vlan tag 100 200 的报文, StreamPort.C 可以收到vlan tag为100 444的报文
   *
   * (删除其中任意一个'mpls或vlan-translate'不会影响另一个的功能)
   */

  testHelper.ExecRetMatchDutB("show mpls l2-circuit", new RegExp("t1.*?200 "));
  testHelper.ExecRetMatchDutB(
    "show mpls vc-table",
    new RegExp("200.*?192.168.10.10.*?Active"),
  );

  /** StreamPort.A 发送 VLAN 2，StreamPort.B 收到不带 VLAN 的报文 */
  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet: new PacketBuilder()
      .setEthernet({
        dst: "00:00:01:00:00:ee",
        src: "00:00:a0:0a:00:66",
        type: 0x8100,
      })
      .setVLAN({ vlan: 2, type: 0x0800 })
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
      })
      .setIPv4({ src: "1.1.1.1", dst: "2.2.2.2" }),
    expected_count: 10,
  });

  /** StreamPort.A 发送 VLAN 123，StreamPort.C 收到 VLAN 333 */
  testHelper.startCapture(StreamPort.C);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet: new PacketBuilder()
      .setEthernet({
        dst: "00:00:01:00:00:ee",
        src: "00:00:a0:0a:00:66",
        type: 0x8100,
      })
      .setVLAN({ vlan: 123, type: 0x0800 })
      .setIPv4({ src: "1.1.1.1", dst: "2.2.2.2" }),
    transmit_param: {
      mode: TransmitMode.STEP,
      param: { step_count: 10 },
    },
  });
  testHelper.addPktChecker({
    port: StreamPort.C,
    packet: new PacketBuilder()
      .setEthernet({
        dst: "00:00:01:00:00:ee",
        src: "00:00:a0:0a:00:66",
        type: 0x8100,
      })
      .setVLAN({ vlan: 333, type: 0x0800 })
      .setIPv4({ src: "1.1.1.1", dst: "2.2.2.2" }),
    expected_count: 10,
  });

  /** StreamPort.A 发送外层 200、内层 100，StreamPort.C 收到外层 444、内层 100 */
  testHelper.startCapture(StreamPort.C);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet: new PacketBuilder()
      .setEthernet({
        dst: "00:00:01:00:00:ee",
        src: "00:00:a0:0a:00:66",
        type: 0x8100,
      })
      .setVLAN({ vlan: 200, type: 0x8100 })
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
      .setEthernet({
        dst: "00:00:01:00:00:ee",
        src: "00:00:a0:0a:00:66",
        type: 0x8100,
      })
      .setVLAN({ vlan: 444, type: 0x8100 })
      .setVLAN({ vlan: 100, type: 0x0800 })
      .setIPv4({ src: "1.1.1.1", dst: "2.2.2.2" }),
    expected_count: 10,
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    "vlan database",
    "no vlan 2-500",
    "exit",
    `interface ${Port.A}`,
    "disable-ldp",
    "switchport",
    "exit",
    `interface ${Port.D}`,
    "no mpls-l2-circuit t1",
    "switchport mode access",
    "exit",
    `interface ${Port.B}`,
    "switchport mode access",
    "exit",
    "no vlan mapping table vm",
    "no ethernet evc 1",
    "no ethernet evc 2",
    "no interface loopback 0",
    "no router rip",
    "no router ldp",
    "no mpls l2-circuit t1",
    "end",
  ]);

  testHelper.CleanConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "disable-ldp",
    "switchport",
    "exit",
    `interface ${Port.D}`,
    "no mpls-l2-circuit t1",
    "exit",
    "no interface loopback 0",
    "no router rip",
    "no router ldp",
    "no mpls l2-circuit t1",
    "end",
  ]);

  await testHelper.startTest();

  expect(testHelper.result()).toBeTruthy();
});
