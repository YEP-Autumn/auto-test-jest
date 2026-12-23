import { LinkConstraint, Port, TestHelper } from "@/utils";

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

test("配置 IPv4、IPv6、VPNv4、EVPN 地址族后设备应接受配置并正确发布和学习 IPv4/IPv6 路由", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipv6 enable",
    `interface ${Port.A}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.12.1/24",
    "ipv6 address 1000::1/64",
    "exit",
    "router bgp 65001",
    "bgp router-id 1.1.1.1",
    "neighbor 10.0.12.2 remote-as 65002",
    "neighbor 1000::2 remote-as 65002",
    "address-family ipv4 unicast",
    "neighbor 10.0.12.2 activate",
    "exit-address-family",
    "address-family ipv6 unicast",
    "neighbor 1000::2 activate",
    "exit-address-family",
    "end",
  ]);

  testHelper.ExecConfigDutB([
    "configure terminal",
    "ipv6 enable",
    `interface ${Port.A}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.12.2/24",
    "ipv6 address 1000::2/64",
    "exit",
    "interface loopback0",
    "ip address 203.0.113.1/32",
    "ipv6 address 2001:db8::1/128",
    "exit",
    "router bgp 65002",
    "bgp router-id 2.2.2.2",
    "neighbor 10.0.12.1 remote-as 65001",
    "neighbor 1000::1 remote-as 65001",
    "address-family ipv4 unicast",
    "neighbor 10.0.12.1 activate",
    "network 203.0.113.1/32",
    "exit-address-family",
    "address-family ipv6 unicast",
    "neighbor 1000::1 activate",
    "network 2001:db8::1/128",
    "exit-address-family",
    "end",
  ]);

  testHelper.ReadyCheckDutA("ping ipv6 1000::2", " 0% packet loss", 60000);
  testHelper.ReadyCheckDutA(
    "show ip bgp neighbors 10.0.12.2",
    "BGP state = Established",
    60000,
  );
  testHelper.ReadyCheckDutA(
    "show bgp ipv6 neighbors 1000::2",
    "BGP state = Established",
    60000,
  );
  testHelper.ReadyCheckDutA(
    "show ip bgp",
    "203.0.113.1/32",
    60000,
  );
  testHelper.ReadyCheckDutA(
    "show bgp ipv6 2001:db8::1/128",
    new RegExp("2001:db8::1/128[\\s\\S]*best"),
    60000,
  );
  testHelper.ExecRetMatchDutA("show ip route 203.0.113.1/32", "203.0.113.1/32");
  testHelper.ExecRetMatchDutA("show ipv6 route 2001:db8::1/128", "2001:db8::1/128");

  testHelper.ExecConfigDutA([
    "configure terminal",
    "evpn",
    "exit",
    "router bgp 65001",
    "address-family vpnv4 unicast",
    "exit-address-family",
    "address-family l2vpn evpn",
    "exit-address-family",
    "end",
  ]);
  testHelper.ExecConfigDutB([
    "configure terminal",
    "evpn",
    "exit",
    "router bgp 65002",
    "address-family vpnv4 unicast",
    "exit-address-family",
    "address-family l2vpn evpn",
    "exit-address-family",
    "end",
  ]);
  testHelper.ExecRetMatchDutA("show running-config", [
    "address-family ipv6",
    "address-family vpnv4 unicast",
    "address-family l2vpn evpn",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no router bgp 65001",
    "no evpn",
    "no interface loopback0",
    `interface ${Port.A}`,
    "no ip address",
    "no ipv6 address",
    "switchport",
    "exit",
    "no ipv6 enable",
    "end",
  ]);
  testHelper.CleanConfigDutB([
    "configure terminal",
    "no router bgp 65002",
    "no evpn",
    "no interface loopback0",
    `interface ${Port.A}`,
    "no ip address",
    "no ipv6 address",
    "switchport",
    "exit",
    "no ipv6 enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
