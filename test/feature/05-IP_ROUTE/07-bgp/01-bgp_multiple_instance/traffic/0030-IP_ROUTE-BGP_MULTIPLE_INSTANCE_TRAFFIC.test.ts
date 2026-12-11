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
    LinkConstraint.three_devices_topo_links_type_3,
  ).init();
});

afterAll(async () => {
  if (testHelper) {
    await testHelper.destroy();
  }
});

/**
 *
 *                         +----------+                   +----------+
 * StreamPort.A <=> PortD--|   DUTA   |--PortA <=> PortA--|   DUTB   |
 *                         +-+-----+--+                   +----+-----+
 *                           |     |                           |
 *                         PortB PortC                       PortB
 *                           |     |                           |
 *                         PortB PortC                       PortA
 *                           |     |                           |
 *                         +-+-----+--+                   +----+-----+
 * StreamPort.B <=> PortD--|   DUTC   |-------------------|   ...    |
 *                         +----------+
 */
test("BGP 三角形拓扑形成 ECMP 且中间节点故障后仍可转发", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.0.1.1/24",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "ip address 10.0.2.1/24",
    "exit",
    `interface ${Port.C}`,
    "no switchport",
    "ip address 10.0.3.1/24",
    "exit",
    `interface ${Port.D}`,
    "no switchport",
    "ip address 192.168.10.1/24",
    "exit",
    "router bgp 65001",
    "neighbor 10.0.1.2 remote-as 65002",
    "neighbor 10.0.2.2 remote-as 65003",
    "neighbor 10.0.3.2 remote-as 65003",
    "max-paths ebgp 2",
    "end",
  ]);

  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.0.1.2/24",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "ip address 10.0.4.2/24",
    "exit",
    "router bgp 65002",
    "neighbor 10.0.1.1 remote-as 65001",
    "neighbor 10.0.4.3 remote-as 65003",
    "end",
  ]);

  testHelper.ExecConfigDutC([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.0.4.3/24",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "ip address 10.0.2.2/24",
    "exit",
    `interface ${Port.C}`,
    "no switchport",
    "ip address 10.0.3.2/24",
    "exit",
    `interface ${Port.D}`,
    "no switchport",
    "ip address 192.168.20.1/24",
    "exit",
    "router bgp 65003",
    "neighbor 10.0.4.2 remote-as 65002",
    "neighbor 10.0.2.1 remote-as 65001",
    "neighbor 10.0.3.1 remote-as 65001",
    "network 192.168.20.0/24",
    "end",
  ]);

  testHelper.ExecConfigDutA(["clear bgp *"]);
  testHelper.ExecConfigDutB(["clear bgp *"]);
  testHelper.ExecConfigDutC(["clear bgp *"]);

  testHelper.ReadyCheckDutA(
    "show ip bgp neighbors",
    new RegExp("10\\.0\\.1\\.2[\\s\\S]*?BGP state = Established"),
    1000 * 90,
  );
  testHelper.ReadyCheckDutA(
    "show ip bgp neighbors",
    new RegExp("10\\.0\\.2\\.2[\\s\\S]*?BGP state = Established"),
    1000 * 90,
  );
  testHelper.ReadyCheckDutA(
    "show ip bgp neighbors",
    new RegExp("10\\.0\\.3\\.2[\\s\\S]*?BGP state = Established"),
    1000 * 90,
  );

  testHelper.ReadyCheckDutA(
    "show ip route 192.168.20.0/24",
    "192.168.20.0/24",
    1000 * 120,
  );
  testHelper.ReadyCheckDutA("show ip bgp", "10.0.2.2", 1000 * 120);
  testHelper.ReadyCheckDutA("show ip bgp", "10.0.3.2", 1000 * 120);

  testHelper.ExecRetMatchDutA("show ip bgp", [
    "192.168.20.0/24",
    "10.0.2.2",
    "10.0.3.2",
  ]);
  testHelper.ExecRetMatchDutA("show ip route 192.168.20.0/24", [
    "192.168.20.0/24",
    new RegExp("bgp", "i"),
  ]);

  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "shutdown",
    "exit",
    `interface ${Port.B}`,
    "shutdown",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip route 192.168.20.0/24",
    "192.168.20.0/24",
    1000 * 90,
  );
  testHelper.ReadyCheckDutA("show ip bgp", "10.0.2.2", 1000 * 90);
  testHelper.ReadyCheckDutA("show ip bgp", "10.0.3.2", 1000 * 90);
  testHelper.ExecRetMatchDutA("show ip bgp", [
    "192.168.20.0/24",
    "10.0.2.2",
    "10.0.3.2",
  ]);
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
    "no router bgp 65001",
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "exit",
    `interface ${Port.B}`,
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
    "no router bgp 65002",
    `interface ${Port.A}`,
    "no shutdown",
    "no ip address",
    "switchport",
    "exit",
    `interface ${Port.B}`,
    "no shutdown",
    "no ip address",
    "switchport",
    "end",
  ]);

  testHelper.CleanConfigDutC([
    "configure terminal",
    "no router bgp 65003",
    "no arp 192.168.20.10",
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "exit",
    `interface ${Port.B}`,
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

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
