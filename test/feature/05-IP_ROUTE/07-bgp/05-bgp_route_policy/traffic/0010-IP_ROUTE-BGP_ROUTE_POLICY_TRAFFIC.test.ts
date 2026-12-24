import {
  DeviceARouteMac,
  DeviceBRouteMac,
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
    LinkConstraint.two_devices_topo_links_type_1,
  ).init();
});
afterAll(async () => {
  if (testHelper) await testHelper.destroy();
});
test("配置前缀列表或 route-map 过滤后测试仪流量应仅沿允许前缀转发", async () => {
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
    "ip prefix-list ALLOW seq 10 permit 198.51.100.0/24",
    "router bgp 65001",
    "bgp router-id 1.1.1.1",
    "neighbor 10.0.12.2 remote-as 65002",
    "neighbor 10.0.12.2 prefix-list ALLOW in",
    "end",
  ]);
  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.12.2/24",
    "exit",
    `interface ${Port.D}`,
    "no switchport",
    "no shutdown",
    "ip address 198.51.100.1/24",
    "exit",
    "interface loopback1",
    "ip address 198.52.100.1/32",
    "exit",
    "arp 198.51.100.10 2.2.2",
    "router bgp 65002",
    "bgp router-id 2.2.2.2",
    "neighbor 10.0.12.1 remote-as 65001",
    "network 198.51.100.0/24",
    "network 198.52.100.1/32",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip bgp neighbors 10.0.12.2",
    "BGP state = Established",
    60000,
  );
  testHelper.ExecConfigDutB(["clear ip bgp 10.0.12.1"]);
  testHelper.ReadyCheckDutA(
    "show ip route 198.51.100.0/24",
    "198.51.100.0/24",
    60000,
  );
  testHelper.ExecRetMatchDutA("show ip bgp", "198.52.100.1/32", true);
  testHelper.ReadyCheckDutB("show ip arp", "198.51.100.10", 30000);
  const packet = new PacketBuilder()
    .setEthernet({
      dst: DeviceARouteMac,
      src: "00:00:00:11:22:33",
      type: 0x0800,
    })
    .setIPv4({ src: "192.0.2.10", dst: "198.51.100.10" })
    .setUDP({ sport: 1000, dport: 2000 });
  const expected = new PacketBuilder()
    .setEthernet({ dst: "2.2.2", src: DeviceBRouteMac, type: 0x0800 })
    .setIPv4({ src: "192.0.2.10", dst: "198.51.100.10" })
    .setUDP({ sport: 1000, dport: 2000 });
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
    "no ip prefix-list ALLOW",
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
    "no interface loopback1",
    "no arp 198.51.100.10",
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
  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
