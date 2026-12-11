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
test("VXLAN 反向封装前 ACL 丢弃命中 UDP 2000 的流量", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 20",
    "vlan 20 overlay enable",
    "exit",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 9.9.9.1/24",
    "overlay uplink enable",
    "exit",
    `interface ${Port.B}`,
    "shutdown",
    "exit",
    `interface ${Port.D}`,
    "switchport",
    "switchport access vlan 20",
    "exit",
    "interface loopback0",
    "ip address 1.0.1.1/32",
    "exit",
    "ip route 1.0.1.2/32 9.9.9.2",
    "overlay",
    "source 1.0.1.1",
    "remote-vtep 1 ip-address 1.0.1.2 type vxlan",
    "vlan 20 vni 10000",
    "vlan 20 remote-vtep 1",
    "end",
  ]);

  testHelper.ExecConfigDutB([
    "configure terminal",
    "vlan database",
    "vlan 20",
    "vlan 20 overlay enable",
    "exit",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 9.9.9.2/24",
    "overlay uplink enable",
    "exit",
    `interface ${Port.B}`,
    "shutdown",
    "exit",
    `interface ${Port.D}`,
    "switchport",
    "switchport access vlan 20",
    "exit",
    "interface loopback0",
    "ip address 1.0.1.2/32",
    "exit",
    "ip route 1.0.1.1/32 9.9.9.1",
    "overlay",
    "source 1.0.1.2",
    "remote-vtep 1 ip-address 1.0.1.1 type vxlan",
    "vlan 20 vni 10000",
    "vlan 20 remote-vtep 1",
    "exit",
    "end",
  ]);

  // 等待两端 VXLAN VLAN/VNI 编程完成，再发包
  testHelper.ReadyCheckDutA(
    "show overlay vlan 20",
    new RegExp("VNI\\s*:\\s*10000"),
    30_000,
  );
  testHelper.ReadyCheckDutB(
    "show overlay vlan 20",
    new RegExp("VNI\\s*:\\s*10000"),
    30_000,
  );

  const packet = new PacketBuilder()
    .setEthernet({
      dst: "ff:ff:ff:ff:ff:ff",
      src: "0011.2233.4466",
      type: 0x0800,
    })
    .setIPv4({ src: "10.20.0.2", dst: "10.20.0.1", proto: 17, tos: 40 })
    .setUDP({ sport: 2000, dport: 2000 });

  // 正向 baseline：ACL 生效前，VXLAN 应反向转发该 UDP 2000 报文
  testHelper.startCapture(StreamPort.A);
  testHelper.addPktSender({
    port: StreamPort.B,
    packet,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 10 } },
  });
  testHelper.addPktChecker({
    port: StreamPort.A,
    packet,
    expected_count: GreaterThan(0),
  });

  testHelper.ExecConfigDutB([
    "configure terminal",
    "ip access-list vx_acl",
    "10 deny udp any any dst-port eq 2000",
    "20 permit any any any",
    "exit",
    `interface ${Port.D}`,
    "access-group input vx_acl",
    "end",
  ]);

  testHelper.startCapture(StreamPort.A);
  testHelper.addPktSender({
    port: StreamPort.B,
    packet,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 10 } },
  });
  testHelper.addPktChecker({
    port: StreamPort.A,
    packet,
    expected_count: 0,
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    "overlay",
    "no vlan 20 remote-vtep 1",
    "no vlan 20 vni",
    "no remote-vtep 1",
    "no source",
    "exit",
    "no ip route 1.0.1.2/32 9.9.9.2",
    "no interface loopback0",
    `interface ${Port.D}`,
    "no switchport access vlan",
    "switchport mode access",
    "exit",
    `interface ${Port.B}`,
    "no shutdown",
    "exit",
    `interface ${Port.A}`,
    "overlay uplink disable",
    "no ip address",
    "switchport",
    "exit",
    "vlan database",
    "no vlan 20",
    "exit",
    "end",
  ]);

  testHelper.CleanConfigDutB([
    "configure terminal",
    `interface ${Port.D}`,
    "no access-group input",
    "no switchport access vlan",
    "switchport mode access",
    "exit",
    "no ip access-list vx_acl",
    "overlay",
    "no vlan 20 remote-vtep 1",
    "no vlan 20 vni",
    "no remote-vtep 1",
    "no source",
    "exit",
    "no ip route 1.0.1.1/32 9.9.9.1",
    "no interface loopback0",
    `interface ${Port.B}`,
    "no shutdown",
    "exit",
    `interface ${Port.A}`,
    "overlay uplink disable",
    "no ip address",
    "switchport",
    "exit",
    "vlan database",
    "no vlan 20",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
