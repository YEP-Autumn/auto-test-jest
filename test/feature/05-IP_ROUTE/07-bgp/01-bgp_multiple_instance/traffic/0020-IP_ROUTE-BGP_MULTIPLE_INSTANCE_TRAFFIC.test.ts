import {
  DeviceARouteMac,
  DeviceCRouteMac,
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
    LinkConstraint.three_devices_topo_links_type_1,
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
 *  StreamPort.A <=> PortD--|  DUTA  |                   |  DUTB  |--PortB <=> PortB--+
 *                          |        |--PortC <=> PortC--|        |                   |
 *                          +--------+                   +--------+                   |
 *                                                                                    |
 *                                                       +--------+                   |
 *                               StreamPort.B <=> PortD--|  DUTC  |-------------------+
 *                                                       +--------+
 */
test("BGP 邻居故障后路由重建并经备用链路转发到 C", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.0.1.1/24",
    "exit",
    `interface ${Port.C}`,
    "no switchport",
    "ip address 10.0.2.1/24",
    "exit",
    `interface ${Port.D}`,
    "no switchport",
    "ip address 192.168.10.1/24",
    "exit",
    "router bgp 65001 view v1",
    "neighbor 10.0.1.2 remote-as 65002",
    "neighbor 10.0.2.2 remote-as 65002",
    "end",
  ]);

  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.0.1.2/24",
    "exit",
    `interface ${Port.C}`,
    "no switchport",
    "ip address 10.0.2.2/24",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "ip address 10.0.3.2/24",
    "exit",
    "router bgp 65002 view v1",
    "neighbor 10.0.1.1 remote-as 65001",
    "neighbor 10.0.2.1 remote-as 65001",
    "neighbor 10.0.3.3 remote-as 65003",
    "end",
  ]);

  testHelper.ExecConfigDutC([
    "configure terminal",
    `interface ${Port.B}`,
    "no switchport",
    "ip address 10.0.3.3/24",
    "exit",
    `interface ${Port.D}`,
    "no switchport",
    "ip address 192.168.20.1/24",
    "exit",
    "router bgp 65003 view v1",
    "neighbor 10.0.3.2 remote-as 65002",
    "network 192.168.20.0/24",
    "end",
  ]);

  testHelper.ExecConfigDutA(["clear bgp view v1 *"]);
  testHelper.ExecConfigDutB(["clear bgp view v1 *"]);
  testHelper.ExecConfigDutC(["clear bgp view v1 *"]);

  testHelper.ReadyCheckDutA(
    "show ip route 192.168.20.0/24",
    "192.168.20.0/24",
    1000 * 120,
  );

  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "shutdown",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip route 192.168.20.0/24",
    new RegExp("10\\.0\\.2\\.2,\\s+via"),
    1000 * 90,
  );
  testHelper.ExecRetMatchDutA("show ip route 192.168.20.0/24", [
    "192.168.20.0/24",
    new RegExp("bgp", "i"),
  ]);
  testHelper.ExecConfigDutC([
    "configure terminal",
    "arp 192.168.20.10 2.2.2",
    "end",
  ]);
  testHelper.ReadyCheckDutC("show ip arp", "192.168.20.10", 30_000);

  const packet = new PacketBuilder()
    .setEthernet({
      dst: DeviceARouteMac,
      src: "00:00:00:11:22:33",
      type: 0x0800,
    })
    .setIPv4({ src: "192.168.10.10", dst: "192.168.20.10" });

  const expected = new PacketBuilder()
    .setEthernet({
      dst: "2.2.2",
      src: DeviceCRouteMac,
      type: 0x0800,
    })
    .setIPv4({ src: "192.168.10.10", dst: "192.168.20.10" });

  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 10 } },
  });
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: expected,
    expected_count: 10,
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no router bgp 65001 view v1",
    `interface ${Port.A}`,
    "no shutdown",
    "no ip address",
    "switchport",
    "exit",
    `interface ${Port.C}`,
    "no ip address",
    "switchport",
    "exit",
    `interface ${Port.D}`,
    "no ip address",
    "switchport",
    "end",
  ]);

  testHelper.CleanConfigDutB([
    "configure terminal",
    "no router bgp 65002 view v1",
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "exit",
    `interface ${Port.C}`,
    "no ip address",
    "switchport",
    "exit",
    `interface ${Port.B}`,
    "no ip address",
    "switchport",
    "end",
  ]);

  testHelper.CleanConfigDutC([
    "configure terminal",
    "no router bgp 65003 view v1",
    "no arp 192.168.20.10",
    `interface ${Port.B}`,
    "no ip address",
    "switchport",
    "exit",
    `interface ${Port.D}`,
    "no ip address",
    "switchport",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
