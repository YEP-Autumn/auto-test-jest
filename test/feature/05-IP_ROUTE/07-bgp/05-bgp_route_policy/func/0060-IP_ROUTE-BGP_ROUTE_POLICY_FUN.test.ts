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

test("配置 neighbor distribute-list 入向策略后设备应按 ACL 过滤路由", async () => {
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
    "address-family ipv4 unicast",
    "neighbor 10.0.12.2 activate",
    "exit-address-family",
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
    "neighbor 10.0.12.1 remote-as 65001",
    "network 203.0.113.1/32",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    "show ip bgp neighbors 10.0.12.2",
    "BGP state = Established",
    60_000,
  );

  // 先确认无过滤时能够学到路由，再下发 distribute-list 验证过滤生效。
  testHelper.ReadyCheckDutA("show ip bgp", "203.0.113.1/32", 60_000);
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip access-list ACL1",
    "10 deny any any any",
    "exit",
    "router bgp 65001",
    "neighbor 10.0.12.2 distribute-list ACL1 in",
    "end",
  ]);
  testHelper.ExecConfigDutA(["clear ip bgp 10.0.12.2"]);
  testHelper.ReadyCheckDutA("show ip bgp", "203.0.113.1/32", 30_000, true);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no router bgp 65001",
    "no ip access-list ACL1",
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
    "no ip address",
    "switchport",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
