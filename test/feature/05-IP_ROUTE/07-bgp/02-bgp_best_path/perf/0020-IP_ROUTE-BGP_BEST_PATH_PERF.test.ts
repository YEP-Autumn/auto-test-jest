import { dut, link, Port, TestHelper, topo } from "@/utils";
jest.setTimeout(1000 * 60 * 10);
let testHelper: TestHelper;
beforeAll(async () => {
  testHelper = await new TestHelper(
    topo(link(dut("A", "A"), dut("C", "A"))),
  ).init();
});
afterAll(async () => {
  if (testHelper) await testHelper.destroy();
});
test("配置 BGP 前缀后设备应在 10s 内将前缀选为最优路径", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.12.1/24",
    "exit",
    "end",
  ]);
  testHelper.ExecConfigDutC([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.12.2/24",
    "exit",
    "interface loopback1",
    "ip address 203.0.113.1/32",
    "exit",
    "end",
  ]);
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router bgp 65001",
    "neighbor 10.0.12.2 remote-as 65002",
    "end",
  ]);
  testHelper.ExecConfigDutC([
    "configure terminal",
    "router bgp 65002",
    "neighbor 10.0.12.1 remote-as 65001",
    "network 203.0.113.1/32",
    "end",
  ]);
  let startedAt = 0;
  testHelper.ExecCustomDutA(async () => {
    startedAt = Date.now();
    return true;
  });
  testHelper.ExecCustomDutA(async (dut) => {
    for (let i = 0; i < 50; i++) {
      const out = await dut.safeExec("show ip bgp 203.0.113.1/32");
      if (/203\.0\.113\.1\/32[\s\S]*best/.test(out)) {
        return Date.now() - startedAt < 10_000;
      }
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
    return false;
  });
  testHelper.CleanConfigDutA([
    "configure terminal",
    "no router bgp 65001",
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "exit",
    "end",
  ]);
  testHelper.CleanConfigDutC([
    "configure terminal",
    "no router bgp 65002",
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
