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

test("配置 neighbor unsuppress-map 后设备应对指定邻居恢复被聚合抑制的明细", async () => {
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
    "interface loopback0",
    "ip address 203.0.113.1/32",
    "exit",
    "interface loopback2",
    "ip address 203.0.114.1/32",
    "exit",
    "ip prefix-list P203 seq 10 permit 203.0.113.1/32",
    "route-map RM1 permit 10",
    "match ip address prefix-list P203",
    "exit",
    "router bgp 65002",
    "bgp router-id 2.2.2.2",
    "neighbor 10.0.12.1 remote-as 65001",
    "address-family ipv4 unicast",
    "neighbor 10.0.12.1 activate",
    "exit-address-family",
    "network 203.0.113.1/32",
    "network 203.0.114.1/32",
    "aggregate-address 203.0.112.0/21 summary-only",
    "neighbor 10.0.12.1 unsuppress-map RM1",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    "show ip bgp neighbors 10.0.12.2",
    "BGP state = Established",
    60_000,
  );

  testHelper.ReadyCheckDutA("show ip bgp", "203.0.112.0/21", 60_000);
  testHelper.ReadyCheckDutA("show ip bgp", "203.0.113.1/32", 60_000);
  testHelper.ExecRetMatchDutA("show ip bgp", "203.0.114.1/32", true);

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
    "no route-map RM1",
    "no ip prefix-list P203",
    "no interface loopback0",
    "no interface loopback2",
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
