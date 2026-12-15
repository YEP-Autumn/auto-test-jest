import {
  GreaterThan,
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
    LinkConstraint.two_devices_topo_links_type_4,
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
 *                          |        |--PortB <=> PortB--|        |
 *                          +--------+                   +--------+
 *
 */
test("跨设备路径上 ACL 命中的 UDP 流量被丢弃", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 10",
    "exit",
    `interface ${Port.A}`,
    "switchport mode access",
    "switchport access vlan 10",
    "exit",
    `interface ${Port.B}`,
    "shutdown",
    "exit",
    `interface ${Port.D}`,
    "switchport mode access",
    "switchport access vlan 10",
    "exit",
    "end",
  ]);

  testHelper.ExecConfigDutB([
    "configure terminal",
    "vlan database",
    "vlan 10",
    "exit",
    `interface ${Port.A}`,
    "switchport mode access",
    "switchport access vlan 10",
    "exit",
    `interface ${Port.B}`,
    "shutdown",
    "exit",
    `interface ${Port.D}`,
    "switchport mode access",
    "switchport access vlan 10",
    "end",
  ]);

  const denied = new PacketBuilder()
    .setEthernet({
      dst: "0011.2233.4466",
      src: "0011.2233.4455",
      type: 0x0800,
    })
    .setIPv4({ src: "10.1.0.1", dst: "10.2.0.1", proto: 17 })
    .setUDP({ sport: 1000, dport: 2000 });

  // 正向 baseline：ACL 生效前，UDP 流量应可跨设备转发
  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet: denied,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 10 } },
  });
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: denied,
    expected_count: GreaterThan(0),
  });

  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip access-list multi_acl",
    "10 deny udp any any dst-port eq 2000",
    "20 permit any any any",
    "exit",
    `interface ${Port.D}`,
    "access-group input multi_acl",
    "end",
  ]);

  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet: denied,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 10 } },
  });
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: denied,
    expected_count: 0,
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.D}`,
    "no access-group input",
    "no switchport access vlan",
    "switchport mode access",
    "exit",
    "no ip access-list multi_acl",
    `interface ${Port.B}`,
    "no shutdown",
    "exit",
    `interface ${Port.A}`,
    "no switchport access vlan",
    "switchport mode access",
    "exit",
    "vlan database",
    "no vlan 10",
    "exit",
    "end",
  ]);

  testHelper.CleanConfigDutB([
    "configure terminal",
    `interface ${Port.B}`,
    "no shutdown",
    "exit",
    `interface ${Port.A}`,
    "no switchport access vlan",
    "switchport mode access",
    "exit",
    `interface ${Port.D}`,
    "no switchport access vlan",
    "switchport mode access",
    "exit",
    "vlan database",
    "no vlan 10",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
