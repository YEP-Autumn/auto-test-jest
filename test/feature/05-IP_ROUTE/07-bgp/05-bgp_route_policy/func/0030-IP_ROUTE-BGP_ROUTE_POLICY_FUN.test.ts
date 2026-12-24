import { dut, link, Port, TestHelper, topo } from "@/utils";

jest.setTimeout(1000 * 60 * 10);

let testHelper: TestHelper;

beforeAll(async () => {
  testHelper = await new TestHelper(
    topo(link(dut("A", "A"), dut("B", "A"))),
  ).init();
});

afterAll(async () => {
  if (testHelper) {
    await testHelper.destroy();
  }
});

test("配置 as-path access-list 与 filter-list 后设备应按正则过滤路由", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.12.1/24",
    "exit",
    "ip as-path access-list ASFILTER permit ^65002$",
    "router bgp 65001",
    "bgp router-id 1.1.1.1",
    "neighbor 10.0.12.2 remote-as 65002",
    "neighbor 10.0.12.2 filter-list ASFILTER in",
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
    60_000,
  );

  testHelper.ReadyCheckDutA("show ip bgp", "203.0.113.1/32", 60_000);
  testHelper.ExecRetMatchDutA("show ip bgp", "198.51.100.1/32");
  testHelper.ExecConfigDutA([
    "configure terminal",
    "no ip as-path access-list ASFILTER permit ^65002$",
    "ip as-path access-list ASFILTER deny ^65002$",
    "ip as-path access-list ASFILTER permit .*",
    "end",
  ]);
  testHelper.ExecConfigDutA(["clear ip bgp 10.0.12.2 soft in"]);
  testHelper.ReadyCheckDutA("show ip bgp", "203.0.113.1/32", 30_000, true);

  testHelper.CleanConfigDutA(
    [
      "configure terminal",
      "no router bgp 65001",
      "no ip as-path access-list ASFILTER permit ^65002$",
      "no ip as-path access-list ASFILTER deny ^65002$",
      "no ip as-path access-list ASFILTER permit .*",
      `interface ${Port.A}`,
      "no ip address",
      "switchport",
      "exit",
      "end",
    ],
    true,
  );
  testHelper.CleanConfigDutB(
    [
      "configure terminal",
      "no router bgp 65002",
      "no interface loopback0",
      "no interface loopback1",
      `interface ${Port.A}`,
      "no ip address",
      "switchport",
      "exit",
      "end",
    ],
    true,
  );

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
