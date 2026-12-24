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

test("配置多实例或 VRF 后不同实例测试仪流量应隔离转发不串通", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip vrf blue",
    "rd 1:1",
    "exit",
    "ip vrf red",
    "rd 2:2",
    "exit",
    `interface ${Port.A}`,
    "no switchport",
    "no shutdown",
    "ip vrf forwarding blue",
    "ip address 10.0.12.1/24",
    "exit",
    `interface ${Port.C}`,
    "no switchport",
    "no shutdown",
    "ip vrf forwarding red",
    "ip address 10.0.13.1/24",
    "exit",
    `interface ${Port.D}`,
    "no switchport",
    "no shutdown",
    "ip vrf forwarding blue",
    "ip address 192.0.2.1/24",
    "exit",
    "router bgp 65001 view v1",
    "address-family ipv4 vrf blue",
    "neighbor 10.0.12.2 remote-as 65002",
    "exit",
    "exit",
    "router bgp 65001 view v2",
    "address-family ipv4 vrf red",
    "neighbor 10.0.13.2 remote-as 65003",
    "exit",
    "exit",
    "end",
  ]);

  testHelper.ExecConfigDutB([
    "configure terminal",
    "ip vrf blue",
    "rd 1:2",
    "exit",
    "ip vrf red",
    "rd 2:3",
    "exit",
    `interface ${Port.A}`,
    "no switchport",
    "no shutdown",
    "ip vrf forwarding blue",
    "ip address 10.0.12.2/24",
    "exit",
    `interface ${Port.C}`,
    "no switchport",
    "no shutdown",
    "ip vrf forwarding red",
    "ip address 10.0.13.2/24",
    "exit",
    `interface ${Port.D}`,
    "no switchport",
    "no shutdown",
    "ip vrf forwarding blue",
    "ip address 198.51.100.1/24",
    "exit",
    "interface loopback1",
    "ip vrf forwarding red",
    "ip address 198.52.100.1/32",
    "exit",
    "arp vrf blue 198.51.100.10 2.2.2",
    "router bgp 65002 view v1",
    "bgp router-id 2.2.2.2",
    "address-family ipv4 vrf blue",
    "neighbor 10.0.12.1 remote-as 65001",
    "redistribute connected",
    "exit",
    "exit",
    "router bgp 65003 view v2",
    "bgp router-id 3.3.3.3",
    "address-family ipv4 vrf red",
    "neighbor 10.0.13.1 remote-as 65001",
    "redistribute connected",
    "exit",
    "exit",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    "show ip bgp vpnv4 vrf blue neighbors",
    "BGP state = Established",
    60000,
  );
  testHelper.ReadyCheckDutA(
    "show ip bgp vpnv4 vrf red neighbors",
    "BGP state = Established",
    60000,
  );
  testHelper.ReadyCheckDutA(
    "show ip route vrf blue",
    new RegExp("B[\\s\\S]*?198\\.51\\.100\\.0/24"),
    60000,
  );
  testHelper.ReadyCheckDutA(
    "show ip route vrf red",
    new RegExp("B[\\s\\S]*?198\\.52\\.100\\.1/32"),
    60000,
  );
  testHelper.ExecRetMatchDutA(
    "show ip route vrf blue",
    "198.52.100.1/32",
    true,
  );
  testHelper.ExecRetMatchDutA("show ip route vrf red", "198.51.100.0/24", true);
  testHelper.ExecRetMatchDutA("show ip route", "198.51.100.0/24", true);
  testHelper.ReadyCheckDutB("show ip arp vrf blue", "198.51.100.10", 30000);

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
    "no router bgp 65001 view v1",
    "no router bgp 65001 view v2",
    `interface ${Port.A}`,
    "no ip address",
    "no ip vrf forwarding",
    "switchport",
    "exit",
    `interface ${Port.C}`,
    "no ip address",
    "no ip vrf forwarding",
    "switchport",
    "exit",
    `interface ${Port.D}`,
    "no ip address",
    "no ip vrf forwarding",
    "switchport",
    "exit",
    "no ip vrf blue",
    "no ip vrf red",
    "end",
  ]);
  testHelper.CleanConfigDutB([
    "configure terminal",
    "no router bgp 65002 view v1",
    "no router bgp 65003 view v2",
    "no arp vrf blue 198.51.100.10",
    "no interface loopback1",
    `interface ${Port.A}`,
    "no ip address",
    "no ip vrf forwarding",
    "switchport",
    "exit",
    `interface ${Port.C}`,
    "no ip address",
    "no ip vrf forwarding",
    "switchport",
    "exit",
    `interface ${Port.D}`,
    "no ip address",
    "no ip vrf forwarding",
    "switchport",
    "exit",
    "no ip vrf blue",
    "no ip vrf red",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
