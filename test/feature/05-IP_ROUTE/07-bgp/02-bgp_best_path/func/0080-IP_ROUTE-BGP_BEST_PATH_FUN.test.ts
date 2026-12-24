import { dut, link, Port, TestHelper, topo } from "@/utils";
jest.setTimeout(1000 * 60 * 10);
let testHelper: TestHelper;
beforeAll(async () => {
  testHelper = await new TestHelper(
    topo(
      link(dut("A", "A"), dut("B", "A")),
      link(dut("A", "B"), dut("C", "B")),
    ),
  ).init();
});
afterAll(async () => {
  if (testHelper) await testHelper.destroy();
});
test("同前缀存在 EBGP 与 IBGP 路径时设备应优选 EBGP 路径", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.12.1/24",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.13.1/24",
    "exit",
    "router bgp 65001",
    "bgp router-id 1.1.1.1",
    "neighbor 10.0.12.2 remote-as 65002",
    "neighbor 10.0.13.2 remote-as 65001",
    "end",
  ]);
  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.12.2/24",
    "exit",
    "interface loopback1",
    "ip address 203.0.113.1/32",
    "exit",
    "router bgp 65002",
    "bgp router-id 2.2.2.2",
    "neighbor 10.0.12.1 remote-as 65001",
    "network 203.0.113.1/32",
    "end",
  ]);
  testHelper.ExecConfigDutC([
    "configure terminal",
    `interface ${Port.B}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.13.2/24",
    "exit",
    "interface loopback1",
    "ip address 203.0.113.1/32",
    "exit",
    "route-map PREP permit 10",
    "set as-path prepend 65002",
    "exit",
    "router bgp 65001",
    "bgp router-id 3.3.3.3",
    "neighbor 10.0.13.1 remote-as 65001",
    "neighbor 10.0.13.1 next-hop-self",
    "neighbor 10.0.13.1 route-map PREP out",
    "network 203.0.113.1/32",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip bgp neighbors 10.0.12.2",
    "BGP state = Established",
    60000,
  );
  testHelper.ReadyCheckDutA(
    "show ip bgp neighbors 10.0.13.2",
    "BGP state = Established",
    60000,
  );
  testHelper.ReadyCheckDutA("show ip bgp 203.0.113.1/32", "10.0.12.2", 60000);
  testHelper.ReadyCheckDutA("show ip bgp 203.0.113.1/32", "10.0.13.2", 60000);
  testHelper.ReadyCheckDutA("show ip route 203.0.113.1/32", "10.0.12.2", 60000);
  testHelper.ExecRetMatchDutA(
    "show ip bgp",
    new RegExp("\\*>\\s+10\\.0\\.12\\.2"),
  );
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
    "end",
  ]);
  testHelper.CleanConfigDutB([
    "configure terminal",
    "no router bgp 65002",
    "no interface loopback1",
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "exit",
    "end",
  ]);
  testHelper.CleanConfigDutC([
    "configure terminal",
    "no router bgp 65001",
    "no route-map PREP",
    "no interface loopback1",
    `interface ${Port.B}`,
    "no ip address",
    "switchport",
    "exit",
    "end",
  ]);
  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
