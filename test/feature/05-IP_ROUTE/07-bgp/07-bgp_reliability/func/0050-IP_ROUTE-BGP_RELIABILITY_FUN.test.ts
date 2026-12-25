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
test("配置 bgp fast-external-failover 后设备应在直连 EBGP 链路故障时立即重置会话", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.12.1/24",
    "exit",
    "router bgp 65001",
    "bgp router-id 1.1.1.1",
    "bgp fast-external-failover",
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
    "router bgp 65002",
    "bgp router-id 2.2.2.2",
    "bgp fast-external-failover",
    "neighbor 10.0.12.1 remote-as 65001",
    "network 203.0.113.1/32",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip bgp neighbors 10.0.12.2",
    "BGP state = Established",
    60000,
  );
  testHelper.ReadyCheckDutA("show ip bgp", "203.0.113.1/32", 60000);
  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "shutdown",
    "end",
  ]);
  testHelper.ReadyCheckDutB(
    "show ip bgp neighbors 10.0.12.1",
    new RegExp("BGP state = (Idle|Active|Connect|OpenSent|OpenConfirm)"),
    10000,
  );
  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "no shutdown",
    "end",
  ]);
  testHelper.ReadyCheckDutB(
    "show ip bgp neighbors 10.0.12.1",
    "BGP state = Established",
    60000,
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
    "no interface loopback0",
    `interface ${Port.A}`,
    "no shutdown",
    "no ip address",
    "switchport",
    "exit",
    "end",
  ]);
  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
