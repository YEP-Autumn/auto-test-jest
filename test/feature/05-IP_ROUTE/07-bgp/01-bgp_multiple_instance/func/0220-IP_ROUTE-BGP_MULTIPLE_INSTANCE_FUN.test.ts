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

test("配置多实例 view 与 VRF 后设备应隔离各实例 BGP 路由和状态", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip vrf vpn1",
    "rd 1:1",
    "exit",
    "ip vrf vpn2",
    "rd 2:2",
    "exit",
    `interface ${Port.A}`,
    "no switchport",
    "no shutdown",
    "ip vrf forwarding vpn1",
    "ip address 10.0.12.1/24",
    "exit",
    `interface ${Port.C}`,
    "no switchport",
    "no shutdown",
    "ip vrf forwarding vpn2",
    "ip address 10.0.13.1/24",
    "exit",
    "router bgp 65001 view v1",
    "address-family ipv4 vrf vpn1",
    "neighbor 10.0.12.2 remote-as 65002",
    "exit",
    "exit",
    "router bgp 65001 view v2",
    "address-family ipv4 vrf vpn2",
    "neighbor 10.0.13.2 remote-as 65003",
    "exit",
    "exit",
    "end",
  ]);

  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.12.2/24",
    "exit",
    `interface ${Port.C}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.13.2/24",
    "exit",
    "interface loopback1",
    "ip address 203.0.113.1/32",
    "exit",
    "interface loopback2",
    "ip address 203.0.114.1/32",
    "exit",
    "router bgp 65002 view v1",
    "bgp router-id 2.2.2.2",
    "neighbor 10.0.12.1 remote-as 65001",
    "network 203.0.113.1/32",
    "exit",
    "router bgp 65003 view v2",
    "bgp router-id 3.3.3.3",
    "neighbor 10.0.13.1 remote-as 65001",
    "network 203.0.114.1/32",
    "exit",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    "show ip bgp vpnv4 vrf vpn1 neighbors",
    "BGP state = Established",
    60000,
  );
  testHelper.ReadyCheckDutA(
    "show ip bgp vpnv4 vrf vpn2 neighbors",
    "BGP state = Established",
    60000,
  );
  testHelper.ReadyCheckDutA(
    "show ip route vrf vpn1",
    new RegExp("B[\\s\\S]*?203\\.0\\.113\\.1/32"),
    60000,
  );
  testHelper.ReadyCheckDutA(
    "show ip route vrf vpn2",
    new RegExp("B[\\s\\S]*?203\\.0\\.114\\.1/32"),
    60000,
  );
  testHelper.ExecRetMatchDutA("show ip bgp vpnv4 vrf vpn1", "203.0.113.1/32");
  testHelper.ExecRetMatchDutA(
    "show ip bgp vpnv4 vrf vpn1",
    "203.0.114.1/32",
    true,
  );
  testHelper.ExecRetMatchDutA("show ip bgp vpnv4 vrf vpn2", "203.0.114.1/32");
  testHelper.ExecRetMatchDutA(
    "show ip bgp vpnv4 vrf vpn2",
    "203.0.113.1/32",
    true,
  );

  testHelper.ExecConfigDutB([
    "configure terminal",
    "router bgp 65002 view v1",
    "neighbor 10.0.12.1 shutdown",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip bgp vpnv4 vrf vpn1 neighbors",
    new RegExp("BGP state = (Idle|Active|Connect|OpenSent|OpenConfirm)"),
    30000,
  );
  testHelper.ReadyCheckDutA(
    "show ip bgp vpnv4 vrf vpn2 neighbors",
    "BGP state = Established",
    30000,
  );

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
    "no ip vrf vpn1",
    "no ip vrf vpn2",
    "end",
  ]);
  testHelper.CleanConfigDutB([
    "configure terminal",
    "no router bgp 65002 view v1",
    "no router bgp 65003 view v2",
    "no interface loopback1",
    "no interface loopback2",
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "exit",
    `interface ${Port.C}`,
    "no ip address",
    "switchport",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
