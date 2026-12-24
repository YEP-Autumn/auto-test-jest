import { dut, link, Port, TestHelper, topo } from "@/utils";
jest.setTimeout(1000 * 60 * 10);
let testHelper: TestHelper;
beforeAll(async () => {
  testHelper = await new TestHelper(
    topo(
      link(dut("A", "A"), dut("C", "A")),
      link(dut("A", "C"), dut("C", "C")),
    ),
  ).init();
});
afterAll(async () => {
  if (testHelper) await testHelper.destroy();
});

test("配置 local-preference 后设备应优选 local-preference 更高的 BGP 路径", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.12.1/24",
    "exit",
    `interface ${Port.C}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.23.1/24",
    "exit",
    "route-map LP200 permit 10",
    "set local-preference 200",
    "exit",
    "route-map LP100 permit 10",
    "set local-preference 100",
    "exit",
    "router bgp 65001",
    "bgp router-id 1.1.1.1",
    "neighbor 10.0.12.2 remote-as 65002",
    "neighbor 10.0.23.2 remote-as 65002",
    "neighbor 10.0.12.2 route-map LP200 in",
    "neighbor 10.0.23.2 route-map LP100 in",
    "end",
  ]);
  testHelper.ExecConfigDutC([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.12.2/24",
    "exit",
    `interface ${Port.C}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.23.2/24",
    "exit",
    "interface loopback0",
    "ip address 203.0.113.1/32",
    "exit",
    "router bgp 65002",
    "bgp router-id 2.2.2.2",
    "neighbor 10.0.12.1 remote-as 65001",
    "neighbor 10.0.23.1 remote-as 65001",
    "network 203.0.113.1/32",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip bgp neighbors 10.0.12.2",
    "BGP state = Established",
    60000,
  );
  testHelper.ReadyCheckDutA(
    "show ip bgp neighbors 10.0.23.2",
    "BGP state = Established",
    60000,
  );
  testHelper.ReadyCheckDutA("show ip bgp", "203.0.113.1/32", 60000);
  testHelper.ReadyCheckDutA("show ip bgp 203.0.113.1/32", "10.0.12.2", 60000);
  testHelper.ReadyCheckDutA("show ip bgp 203.0.113.1/32", "10.0.23.2", 60000);
  testHelper.ExecRetMatchDutA("show ip bgp 203.0.113.1/32", [
    "localpref 200",
    "10.0.12.2",
    "best",
  ]);
  testHelper.CleanConfigDutA([
    "configure terminal",
    "no router bgp 65001",
    "no route-map LP200",
    "no route-map LP100",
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
  testHelper.CleanConfigDutC([
    "configure terminal",
    "no router bgp 65002",
    "no interface loopback0",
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
