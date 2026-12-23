import { LinkConstraint, Port, TestHelper } from "@/utils";

jest.setTimeout(1000 * 60 * 15);
let testHelper: TestHelper;
beforeAll(async () => {
  testHelper = await new TestHelper(
    LinkConstraint.two_devices_topo_links_type_1,
  ).init();
});
afterAll(async () => {
  if (testHelper) await testHelper.destroy();
});

test("大量前缀场景下修改策略并执行软刷新后设备应在 60s 内完成收敛", async () => {
  const prefixes = Array.from(
    { length: 500 },
    (_, i) => `203.${Math.floor(i / 256)}.${i % 256}.0/24`,
  );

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
    "neighbor 10.0.12.2 soft-reconfiguration inbound",
    "end",
  ]);

  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.12.2/24",
    "exit",
    ...prefixes.map((prefix) => `ip route ${prefix} null0`),
    "router bgp 65002",
    "bgp router-id 2.2.2.2",
    "neighbor 10.0.12.1 remote-as 65001",
    "redistribute static",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    "show ip bgp neighbors 10.0.12.2",
    "BGP state = Established",
    60000,
  );
  testHelper.ExecCustomDutA(async (dut) => {
    for (let i = 0; i < 60; i++) {
      const out = await dut.safeExec("show ip bgp summary");
      const line = out
        .split("\n")
        .find((item) => /^\s*10\.0\.12\.2\s+4\s+65002\s/.test(item));
      if (line && /\s500\s*$/.test(line)) {
        return true;
      }
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
    return false;
  });

  testHelper.ExecConfigDutA([
    "configure terminal",
    "route-map SETLP permit 10",
    "set local-preference 200",
    "exit",
    "router bgp 65001",
    "neighbor 10.0.12.2 route-map SETLP in",
    "end",
  ]);

  let startedAt = 0;
  testHelper.ExecCustomDutA(async () => {
    startedAt = Date.now();
    return true;
  });
  testHelper.ExecConfigDutA(["clear ip bgp 10.0.12.2 soft in"]);
  testHelper.ExecCustomDutA(async (dut) => {
    for (let i = 0; i < 120; i++) {
      const out = await dut.safeExec("show ip bgp");
      const updated = out.match(
        /203\.\d+\.\d+\.0\/24\s+10\.0\.12\.2(?:\s+0)?\s+200\s+0\s+65002/g,
      );
      if ((updated?.length ?? 0) >= 500) {
        const elapsed = Date.now() - startedAt;
        console.log(`BGP 500-prefix soft refresh convergence: ${elapsed} ms`);
        return elapsed < 60_000;
      }
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
    return false;
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no router bgp 65001",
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
    ...prefixes.map((prefix) => `no ip route ${prefix} null0`),
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
