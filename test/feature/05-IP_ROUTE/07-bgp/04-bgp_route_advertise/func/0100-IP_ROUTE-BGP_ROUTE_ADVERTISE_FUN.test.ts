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

test("配置 default-originate 绑定 route-map 后设备应按条件发布默认路由", async () => {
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
    "end",
  ]);

  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.12.2/24",
    "exit",
    "ip prefix-list DEF seq 10 permit 0.0.0.0/0",
    "route-map DEF permit 10",
    "match ip address prefix-list DEF",
    "exit",
    "router bgp 65002",
    "bgp router-id 2.2.2.2",
    "neighbor 10.0.12.1 remote-as 65001",
    "address-family ipv4 unicast",
    "neighbor 10.0.12.1 activate",
    "exit-address-family",
    "neighbor 10.0.12.1 default-originate route-map DEF",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    "show ip bgp neighbors 10.0.12.2",
    "BGP state = Established",
    60_000,
  );

  testHelper.ReadyCheckDutA("show ip bgp", "0.0.0.0/0", 60_000);
  testHelper.ExecRetMatchDutA("show ip bgp 0.0.0.0/0", [
    "0.0.0.0/0",
    "10.0.12.2",
  ]);

  // route-map 条件不匹配时，不应再向对端发布默认路由。
  testHelper.ExecConfigDutB([
    "configure terminal",
    "no ip prefix-list DEF",
    "ip prefix-list DEF seq 10 deny 0.0.0.0/0",
    "end",
  ]);
  testHelper.ExecConfigDutB(["clear ip bgp 10.0.12.1 soft out"]);
  testHelper.ReadyCheckDutA("show ip bgp", "0.0.0.0/0", 60_000, true);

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
    "no ip prefix-list DEF",
    "no route-map DEF",
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
