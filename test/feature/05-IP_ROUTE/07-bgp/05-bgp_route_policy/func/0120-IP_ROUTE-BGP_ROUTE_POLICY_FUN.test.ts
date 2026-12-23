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

test("配置 neighbor attribute-unchanged med 后设备应保持 MED 属性不被修改", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.12.1/24",
    "exit",
    "router bgp 65001",
    "bgp router-id 1.1.1.1",
    "neighbor 10.0.12.2 remote-as 65003",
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
    "router bgp 65003",
    "bgp router-id 3.3.3.3",
    "neighbor 10.0.12.1 remote-as 65001",
    "neighbor 10.0.12.1 attribute-unchanged med",
    "neighbor 10.0.23.2 remote-as 65002",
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
    "route-map SETMED permit 10",
    "set metric 50",
    "exit",
    "router bgp 65002",
    "bgp router-id 2.2.2.2",
    "neighbor 10.0.23.1 remote-as 65003",
    "neighbor 10.0.23.1 route-map SETMED out",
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
    "metric 50",
    "10.0.12.2",
  ]);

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
    "no router bgp 65003",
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
    "no router bgp 65002",
    "no route-map SETMED",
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
