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
test("配置 neighbor timers 后设备应按协商结果运行并在 Hold 超时后断开邻居", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.12.1/24",
    "exit",
    "router bgp 65001",
    "bgp router-id 1.1.1.1",
    "no bgp fast-external-failover",
    "neighbor 10.0.12.2 remote-as 65002",
    "neighbor 10.0.12.2 timers 1 3",
    "end",
  ]);
  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.12.2/24",
    "exit",
    "router bgp 65002",
    "bgp router-id 2.2.2.2",
    "no bgp fast-external-failover",
    "neighbor 10.0.12.1 remote-as 65001",
    "neighbor 10.0.12.1 timers 1 3",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip bgp neighbors 10.0.12.2",
    "BGP state = Established",
    60000,
  );
  testHelper.ExecRetMatchDutA("show ip bgp neighbors 10.0.12.2", [
    "hold time is 3, keepalive interval is 1",
  ]);
  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "shutdown",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip bgp neighbors 10.0.12.2",
    new RegExp("BGP state = (Idle|Active|Connect|OpenSent|OpenConfirm)"),
    15000,
  );
  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "no shutdown",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip bgp neighbors 10.0.12.2",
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
