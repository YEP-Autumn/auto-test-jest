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
  if (testHelper) await testHelper.destroy();
});
test("配置 IBGP next-hop-self 后测试仪流量应经 BGP 路径到达对端", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.12.1/24",
    "exit",
    `interface ${Port.D}`,
    "no switchport",
    "no shutdown",
    "ip address 192.0.2.1/24",
    "exit",
    "arp 192.0.2.10 2.2.2",
    "router bgp 65001",
    "bgp router-id 1.1.1.1",
    "neighbor 10.0.12.2 remote-as 65002",
    "network 192.0.2.0/24",
    "end",
  ]);
  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.12.2/24",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.23.1/24",
    "exit",
    "router bgp 65002",
    "bgp router-id 2.2.2.2",
    "neighbor 10.0.12.1 remote-as 65001",
    "neighbor 10.0.23.2 remote-as 65002",
    "neighbor 10.0.23.2 next-hop-self",
    "end",
  ]);
  testHelper.ExecConfigDutC([
    "configure terminal",
    `interface ${Port.B}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.23.2/24",
    "exit",
    `interface ${Port.D}`,
    "no switchport",
    "no shutdown",
    "ip address 198.51.100.1/24",
    "exit",
    "router bgp 65002",
    "bgp router-id 3.3.3.3",
    "neighbor 10.0.23.1 remote-as 65002",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip bgp neighbors 10.0.12.2",
    "BGP state = Established",
    60000,
  );
  testHelper.ReadyCheckDutB(
    "show ip bgp neighbors 10.0.23.2",
    "BGP state = Established",
    60000,
  );
  testHelper.ReadyCheckDutC(
    "show ip route 192.0.2.0/24",
    "192.0.2.0/24",
    60000,
  );
  testHelper.ReadyCheckDutA("show ip arp", "192.0.2.10", 30000);
  const packet = new PacketBuilder()
    .setEthernet({
      dst: DeviceCRouteMac,
      src: "00:00:00:11:22:33",
      type: 0x0800,
    })
    .setIPv4({ src: "198.51.100.10", dst: "192.0.2.10" })
    .setUDP({ sport: 1000, dport: 2000 });
  const expected = new PacketBuilder()
    .setEthernet({ dst: "2.2.2", src: DeviceARouteMac, type: 0x0800 })
    .setIPv4({ src: "198.51.100.10", dst: "192.0.2.10" })
    .setUDP({ sport: 1000, dport: 2000 });
  testHelper.startCapture(StreamPort.A);
  testHelper.addPktSender({
    port: StreamPort.B,
    packet,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 10 } },
  });
  testHelper.addPktChecker({
    port: StreamPort.A,
    packet: expected,
    expected_count: 10,
  });
  testHelper.CleanConfigDutA([
    "configure terminal",
    "no router bgp 65001",
    "no arp 192.0.2.10",
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "exit",
    `interface ${Port.D}`,
    "no ip address",
    "switchport",
    "exit",
    "end",
  ]);
  testHelper.CleanConfigDutB([
    "configure terminal",
    "no router bgp 65002",
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "exit",
    `interface ${Port.B}`,
    "no ip address",
    "switchport",
    "exit",
    "end",
  ]);
  testHelper.CleanConfigDutC([
    "configure terminal",
    "no router bgp 65002",
    `interface ${Port.B}`,
    "no ip address",
    "switchport",
    "exit",
    `interface ${Port.D}`,
    "no ip address",
    "switchport",
    "exit",
    "end",
  ]);
  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
