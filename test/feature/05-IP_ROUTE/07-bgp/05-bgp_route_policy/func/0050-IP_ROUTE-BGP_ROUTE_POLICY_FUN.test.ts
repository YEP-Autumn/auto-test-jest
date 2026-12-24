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

test("配置 route-map 入向与出向 match/set 后设备应使路由属性按策略生效", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.12.1/24",
    "exit",
    "route-map SETIN permit 10",
    "set local-preference 300",
    "exit",
    "router bgp 65001",
    "bgp router-id 1.1.1.1",
    "neighbor 10.0.12.2 remote-as 65002",
    "neighbor 10.0.12.2 route-map SETIN in",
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
    "ip prefix-list P203 seq 10 permit 203.0.113.1/32",
    "route-map SETOUT permit 10",
    "match ip address prefix-list P203",
    "set metric 100",
    "exit",
    "route-map SETOUT permit 20",
    "exit",
    "router bgp 65002",
    "bgp router-id 2.2.2.2",
    "neighbor 10.0.12.1 remote-as 65001",
    "neighbor 10.0.12.1 route-map SETOUT out",
    "network 203.0.113.1/32",
    "network 198.51.100.1/32",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    "show ip bgp neighbors 10.0.12.2",
    "BGP state = Established",
    60_000,
  );

  testHelper.ReadyCheckDutA(
    "show ip bgp 203.0.113.1/32",
    "localpref 300",
    60_000,
  );
  testHelper.ExecRetMatchDutA("show ip bgp 203.0.113.1/32", [
    "203.0.113.1/32",
    "metric 100",
    "localpref 300",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip bgp 198.51.100.1/32",
    "localpref 300",
    60_000,
  );
  testHelper.ExecRetMatchDutA(
    "show ip bgp 198.51.100.1/32",
    new RegExp("metric 100"),
    true,
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no router bgp 65001",
    "no route-map SETIN",
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "exit",
    "end",
  ]);
  testHelper.CleanConfigDutB([
    "configure terminal",
    "no router bgp 65002",
    "no route-map SETOUT",
    "no ip prefix-list P203",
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
