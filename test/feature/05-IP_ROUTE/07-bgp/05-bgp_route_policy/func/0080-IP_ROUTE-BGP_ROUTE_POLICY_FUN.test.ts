import { dut, link, Port, TestHelper, topo } from "@/utils";

jest.setTimeout(1000 * 60 * 10);

let testHelper: TestHelper;

beforeAll(async () => {
  testHelper = await new TestHelper(
    topo(
      link(dut("A", "A"), dut("B", "A")),
      link(dut("B", "B"), dut("C", "B")),
    ),
  ).init();
});

afterAll(async () => {
  if (testHelper) {
    await testHelper.destroy();
  }
});

test("配置 neighbor remove-private-AS 后设备应从出向 AS_PATH 移除私有 AS", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.12.1/24",
    "exit",
    "router bgp 100",
    "bgp router-id 1.1.1.1",
    "neighbor 10.0.12.2 remote-as 200",
    "end",
  ]);

  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.12.2/24",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.23.1/24",
    "exit",
    "router bgp 200",
    "bgp router-id 2.2.2.2",
    "neighbor 10.0.12.1 remote-as 100",
    "address-family ipv4 unicast",
    "neighbor 10.0.12.1 activate",
    "exit-address-family",
    "neighbor 10.0.12.1 remove-private-AS",
    "neighbor 10.0.23.2 remote-as 65001",
    "end",
  ]);

  testHelper.ExecConfigDutC([
    "configure terminal",
    `interface ${Port.B}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.23.2/24",
    "exit",
    "interface loopback0",
    "ip address 203.0.113.1/32",
    "exit",
    "router bgp 65001",
    "bgp router-id 3.3.3.3",
    "neighbor 10.0.23.1 remote-as 200",
    "network 203.0.113.1/32",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    "show ip bgp neighbors 10.0.12.2",
    "BGP state = Established",
    60_000,
  );

  testHelper.ReadyCheckDutB(
    "show ip bgp neighbors 10.0.23.2",
    "BGP state = Established",
    60_000,
  );
  testHelper.ReadyCheckDutA("show ip bgp", "203.0.113.1/32", 60_000);
  testHelper.ExecRetMatchDutA("show ip bgp 203.0.113.1/32", [
    "203.0.113.1/32",
    "200",
  ]);
  testHelper.ExecRetMatchDutA("show ip bgp 203.0.113.1/32", "65001", true);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no router bgp 100",
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "exit",
    "end",
  ]);
  testHelper.CleanConfigDutB([
    "configure terminal",
    "no router bgp 200",
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "exit",
    `interface ${Port.B}`,
    "no ip address",
    "switchport",
    "exit",
    "end",
  ]);
  testHelper.CleanConfigDutC([
    "configure terminal",
    "no router bgp 65001",
    "no interface loopback0",
    `interface ${Port.B}`,
    "no ip address",
    "switchport",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
