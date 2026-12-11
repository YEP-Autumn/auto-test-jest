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
 *
 *   StreamPort.A <=> PortD--+--------+                   +--------+
 *                           |        |--PortA <=> PortA--|        |
 *                           |  DUTA  |                   |  DUTB  |
 *                           |        |--PortC <=> PortC--|        |
 *                           +--------+                   +--------+
 *
 * DUTA 与 DUTB 建立两条 iBGP 会话；DUTB 通过两条会话通告同一前缀
 * 203.0.113.1/32，分别设置 local-preference 200 / 100。
 * DUTA 应优选 local-preference 更高的 200 路径。
 */
test("BGP 同一前缀两条路径时优选 local-preference 更高的路径", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.0.12.1/24",
    "exit",
    `interface ${Port.C}`,
    "no switchport",
    "ip address 10.0.23.1/24",
    "exit",
    "route-map LP200 permit 10",
    "set local-preference 200",
    "exit",
    "route-map LP100 permit 10",
    "set local-preference 100",
    "exit",
    "router bgp 65001",
    "neighbor 10.0.12.2 remote-as 65002",
    "neighbor 10.0.12.2 route-map LP200 in",
    "neighbor 10.0.23.2 remote-as 65002",
    "neighbor 10.0.23.2 route-map LP100 in",
    "end",
  ]);

  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.0.12.2/24",
    "exit",
    `interface ${Port.C}`,
    "no switchport",
    "ip address 10.0.23.2/24",
    "exit",
    "interface loopback1",
    "ip address 203.0.113.1/32",
    "exit",
    "router bgp 65002",
    "neighbor 10.0.12.1 remote-as 65001",
    "neighbor 10.0.23.1 remote-as 65001",
    "network 203.0.113.1/32",
    "end",
  ]);

  // FSM：两条会话必须都到达 Established，且锚定到具体 neighbor 地址
  testHelper.ReadyCheckDutA(
    "show ip bgp neighbors 10.0.12.2",
    "BGP state = Established",
    60_000,
  );
  testHelper.ReadyCheckDutA(
    "show ip bgp neighbors 10.0.23.2",
    "BGP state = Established",
    60_000,
  );

  // 两条路径都进入 BGP 表，local-preference 分别为 200 / 100
  testHelper.ReadyCheckDutA(
    "show ip bgp 203.0.113.1/32",
    "203.0.113.1/32",
    60_000,
  );
  testHelper.ExecRetMatchDutA("show ip bgp 203.0.113.1/32", [
    "10.0.12.2",
    "localpref 200",
    "10.0.23.2",
    "localpref 100",
  ]);

  // Best-path：show ip bgp 中该前缀应带 > 标记（选中 10.0.12.2 / LP200）
  testHelper.ExecRetMatchDutA(
    "show ip bgp",
    new RegExp("\\*>\\s+10\\.0\\.12\\.2"),
  );
  testHelper.ExecRetMatchDutA(
    "show ip bgp 203.0.113.1/32",
    new RegExp("10\\.0\\.12\\.2[\\s\\S]*localpref 200[\\s\\S]*best"),
  );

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
    `interface ${Port.C}`,
    "no ip address",
    "switchport",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
