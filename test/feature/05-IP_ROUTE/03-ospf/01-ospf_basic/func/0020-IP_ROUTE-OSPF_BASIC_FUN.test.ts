import { LinkConstraint, Port, TestHelper } from "@/utils";

jest.setTimeout(1000 * 60 * 10);

let testHelper: TestHelper;

beforeAll(async () => {
  testHelper = await new TestHelper(
    LinkConstraint.two_devices_topo_links_type_2,
  ).init();
});

afterAll(async () => {
  if (testHelper) {
    await testHelper.destroy();
  }
});

/**
 *
 *   +--------+                   +--------+
 *   |        |--PortA <=> PortA--|        |
 *   |  DUTA  |                   |  DUTB  |
 *   |        |--PortB <=> PortB--|        |
 *   +--------+                   +--------+
 *
 */
test("OSPF 邻居建立后学习对端 Loopback 路由并可 ping 通", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.0.12.1/24",
    "exit",
    "router ospf 1",
    "router-id 1.1.1.1",
    "network 10.0.12.0/24 area 0",
    "end",
  ]);

  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.0.12.2/24",
    "exit",
    "interface loopback0",
    "ip address 10.10.10.1/32",
    "exit",
    "router ospf 1",
    "router-id 2.2.2.2",
    "network 10.0.12.0/24 area 0",
    "network 10.10.10.0/24 area 0",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    "show ip route 10.10.10.1/32",
    "10.10.10.1/32",
    1000 * 90,
  );

  testHelper.ExecRetMatchDutA("show ip route 10.10.10.1/32", [
    "10.10.10.1/32",
    new RegExp("ospf", "i"),
  ]);
  testHelper.ReadyCheckDutA("ping 10.10.10.1", " 0% packet loss", 1000 * 20);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no router ospf 1",
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "end",
  ]);

  testHelper.CleanConfigDutB([
    "configure terminal",
    "no router ospf 1",
    "no interface loopback0",
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
