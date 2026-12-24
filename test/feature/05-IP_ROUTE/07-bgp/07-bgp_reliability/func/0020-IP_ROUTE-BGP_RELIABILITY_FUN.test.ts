import { dut, link, Port, TestHelper, topo } from "@/utils";
jest.setTimeout(1000 * 60 * 10);
let testHelper: TestHelper;
beforeAll(async () => {
  testHelper = await new TestHelper(
    topo(link(dut("A", "A"), dut("B", "A"))),
  ).init();
});
afterAll(async () => {
  if (testHelper) await testHelper.destroy();
});
test("配置 route-refresh 能力并执行出向软刷新后设备应使策略修改生效", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.12.1/24",
    "exit",
    "router bgp 65001",
    "bgp router-id 1.1.1.1",
    "neighbor 10.0.12.2 remote-as 65002",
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
    "router bgp 65002",
    "bgp router-id 2.2.2.2",
    "neighbor 10.0.12.1 remote-as 65001",
    "neighbor 10.0.12.1 capability route-refresh",
    "network 203.0.113.1/32",
    "network 198.51.100.1/32",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip bgp neighbors 10.0.12.2",
    "BGP state = Established",
    60000,
  );
  testHelper.ReadyCheckDutA("show ip bgp", "203.0.113.1/32", 60000);
  testHelper.ReadyCheckDutA("show ip bgp", "198.51.100.1/32", 60000);
  testHelper.ExecConfigDutB([
    "configure terminal",
    "ip prefix-list OUT seq 10 permit 203.0.113.1/32",
    "router bgp 65002",
    "neighbor 10.0.12.1 prefix-list OUT out",
    "end",
  ]);
  testHelper.ExecConfigDutB(["clear ip bgp 10.0.12.1 soft out"]);
  testHelper.ReadyCheckDutA("show ip bgp", "198.51.100.1/32", 30000, true);
  testHelper.ExecRetMatchDutA("show ip bgp", "203.0.113.1/32");
  testHelper.ExecRetMatchDutA(
    "show ip bgp neighbors 10.0.12.2",
    "BGP state = Established",
  );
  testHelper.CleanConfigDutA([
    "configure terminal",
    "no router bgp 65001",
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "exit",
    "end",
  ]);
  testHelper.CleanConfigDutB([
    "configure terminal",
    "no router bgp 65002",
    "no ip prefix-list OUT",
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
