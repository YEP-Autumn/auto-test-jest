import { dut, link, Port, TestHelper, topo } from "@/utils";

jest.setTimeout(1000 * 60 * 10);

let testHelper: TestHelper;

beforeAll(async () => {
  testHelper = await new TestHelper(
    topo(link(dut("A", "A"), dut("B", "A"))),
  ).init();
});

afterAll(async () => {
  if (testHelper) {
    await testHelper.destroy();
  }
});

test("配置 community-list 与 route-map 后设备应按 community 设置 local-preference", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.12.1/24",
    "exit",
    "ip community-list 10 permit 65002:100",
    "route-map SETLP permit 10",
    "match community 10",
    "set local-preference 200",
    "exit",
    "route-map SETLP permit 20",
    "set local-preference 100",
    "exit",
    "router bgp 65001",
    "bgp router-id 1.1.1.1",
    "neighbor 10.0.12.2 remote-as 65002",
    "neighbor 10.0.12.2 route-map SETLP in",
    "end",
  ]);

  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.12.2/24",
    "exit",
    "interface loopback0",
    "ip address 203.0.113.1/32",
    "exit",
    "interface loopback1",
    "ip address 198.51.100.1/32",
    "exit",
    "ip prefix-list P203 seq 10 permit 203.0.113.1/32",
    "route-map SETCOMM permit 10",
    "match ip address prefix-list P203",
    "set community 65002:100",
    "exit",
    "route-map SETCOMM permit 20",
    "set community 65002:200",
    "exit",
    "router bgp 65002",
    "bgp router-id 2.2.2.2",
    "neighbor 10.0.12.1 remote-as 65001",
    "address-family ipv4 unicast",
    "neighbor 10.0.12.1 activate",
    "exit-address-family",
    "neighbor 10.0.12.1 route-map SETCOMM out",
    "neighbor 10.0.12.1 send-community both",
    "network 203.0.113.1/32",
    "network 198.51.100.1/32",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    "show ip bgp neighbors 10.0.12.2",
    "BGP state = Established",
    60_000,
  );

  testHelper.ReadyCheckDutA(
    "show ip bgp 203.0.113.1/32",
    "localpref 200",
    60_000,
  );
  testHelper.ExecRetMatchDutA("show ip bgp 203.0.113.1/32", [
    "localpref 200",
    "Community: 65002:100",
  ]);
  testHelper.ExecRetMatchDutA("show ip bgp 198.51.100.1/32", [
    "localpref 100",
    "Community: 65002:200",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no router bgp 65001",
    "no ip community-list 10",
    "no route-map SETLP",
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "exit",
    "end",
  ]);
  testHelper.CleanConfigDutB([
    "configure terminal",
    "no router bgp 65002",
    "no route-map SETCOMM",
    "no ip prefix-list P203",
    "no interface loopback0",
    "no interface loopback1",
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
