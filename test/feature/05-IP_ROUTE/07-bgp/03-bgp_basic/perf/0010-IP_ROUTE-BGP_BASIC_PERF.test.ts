import { LinkConstraint, Port, TestHelper } from "@/utils";

jest.setTimeout(1000 * 60 * 20);
let testHelper: TestHelper;
beforeAll(async () => {
  testHelper = await new TestHelper(
    LinkConstraint.two_devices_topo_links_type_1,
  ).init();
});
afterAll(async () => {
  if (testHelper) await testHelper.destroy();
});

test("批量建立 BGP 邻居并学习 1000 条前缀时设备应在 60s 内完成收敛", async () => {
  const prefixes = Array.from(
    { length: 1000 },
    (_, i) => `203.${Math.floor(i / 256)}.${i % 256}.0/24`,
  );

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
    "ip address 10.0.13.1/24",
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
    ...prefixes.map((prefix) => `ip route ${prefix} null0`),
    "router bgp 65002",
    "bgp router-id 2.2.2.2",
    "neighbor 10.0.12.1 remote-as 65001",
    "neighbor 10.0.13.1 remote-as 65001",
    "redistribute static",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    `show interface ${Port.A}`,
    "Interface current state: UP",
    30000,
  );
  testHelper.ReadyCheckDutB(
    `show interface ${Port.C}`,
    "Interface current state: UP",
    30000,
  );

  let startedAt = 0;
  testHelper.ExecCustomDutA(async () => {
    startedAt = Date.now();
    return true;
  });

  testHelper.ExecConfigDutA([
    "configure terminal",
    "router bgp 65001",
    "bgp router-id 1.1.1.1",
    "neighbor 10.0.12.2 remote-as 65002",
    "neighbor 10.0.13.2 remote-as 65002",
    "end",
  ]);

  testHelper.ExecCustomDutA(async (dut) => {
    for (let i = 0; i < 120; i++) {
      const neighbors = await dut.safeExec("show ip bgp summary");
      const peerLines = neighbors
        .split("\n")
        .filter((line) => /^\s*10\.0\.1[23]\.2\s+4\s+65002\s/.test(line));
      if (
        peerLines.length === 2 &&
        peerLines.every((line) => /\s1000\s*$/.test(line))
      ) {
        const routes = await dut.safeExec("show ip route");
        const learned = new Set(routes.match(/203\.\d+\.\d+\.0\/24/g) ?? []);
        if (learned.size >= 1000) {
          const elapsed = Date.now() - startedAt;
          console.log(`BGP 1000-prefix convergence: ${elapsed} ms`);
          return elapsed < 60_000;
        }
      }
      await new Promise((resolve) => setTimeout(resolve, 500));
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
    `interface ${Port.C}`,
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
    `interface ${Port.C}`,
    "no ip address",
    "switchport",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
