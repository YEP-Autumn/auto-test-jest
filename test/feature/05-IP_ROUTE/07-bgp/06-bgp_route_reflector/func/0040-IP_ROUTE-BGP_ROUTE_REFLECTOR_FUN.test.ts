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
test("配置 peer-group 后设备应统一应用组级策略并使成员会话正常建立", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.12.1/24",
    "exit",
    "ip prefix-list ALLOW seq 10 permit 203.0.113.1/32",
    "router bgp 65001",
    "bgp router-id 1.1.1.1",
    "neighbor PG1 peer-group",
    "neighbor 10.0.12.2 remote-as 65002",
    "neighbor 10.0.12.2 peer-group PG1",
    "neighbor PG1 prefix-list ALLOW in",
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
    "network 203.0.113.1/32",
    "network 198.51.100.1/32",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip bgp neighbors 10.0.12.2",
    "BGP state = Established",
    60000,
  );
  testHelper.ExecRetMatchDutA("show ip bgp neighbors 10.0.12.2", [
    "Member of peer-group PG1",
  ]);
  testHelper.ReadyCheckDutA("show ip bgp", "203.0.113.1/32", 60000);
  testHelper.sleep(3000);
  testHelper.ExecRetMatchDutA("show ip bgp", "198.51.100.1/32", true);
  testHelper.CleanConfigDutA([
    "configure terminal",
    "no router bgp 65001",
    "no ip prefix-list ALLOW",
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "exit",
    "end",
  ]);
  testHelper.CleanConfigDutB([
    "configure terminal",
    "no router bgp 65002",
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
