import { LinkConstraint, Port, TestHelper } from "@/utils";

jest.setTimeout(1000 * 60 * 10);

let testHelper: TestHelper;

beforeAll(async () => {
  testHelper = await new TestHelper(
    LinkConstraint.two_devices_topo_links_type_1,
  ).init();
});

afterAll(async () => {
  if (testHelper) {
    await testHelper.destroy();
  }
});

/**
 * 性能基线：从 BGP 配置完成到前缀进入最优路径的收敛时间。
 *
 * 只使用控制面，不依赖流量仪端口；10s 是当前环境的保守基线，
 * 后续可按 profile/版本收紧或改为记录趋势。
 */
test("BGP 前缀从配置完成到进入最优路径的收敛时间小于 10s", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.0.12.1/24",
    "exit",
    "end",
  ]);

  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.0.12.2/24",
    "exit",
    "interface loopback1",
    "ip address 203.0.113.1/32",
    "exit",
    "end",
  ]);

  let startedAt = 0;
  testHelper.ExecCustomDutA(async () => {
    startedAt = Date.now();
    return true;
  });

  testHelper.ExecConfigDutA([
    "configure terminal",
    "router bgp 65001",
    "neighbor 10.0.12.2 remote-as 65002",
    "end",
  ]);

  testHelper.ExecConfigDutB([
    "configure terminal",
    "router bgp 65002",
    "neighbor 10.0.12.1 remote-as 65001",
    "network 203.0.113.1/32",
    "end",
  ]);

  testHelper.ExecCustomDutA(async (dut) => {
    for (let i = 0; i < 50; i++) {
      const out = await dut.safeExec("show ip bgp 203.0.113.1/32");
      if (/203\.0\.113\.1\/32[\s\S]*best/.test(out)) {
        const elapsed = Date.now() - startedAt;
        console.log(`BGP best-path convergence: ${elapsed} ms`);
        return elapsed < 10_000;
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
    "end",
  ]);

  testHelper.CleanConfigDutB([
    "configure terminal",
    "no router bgp 65002",
    "no interface loopback1",
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
