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
test("两台设备通过 IS-IS 学习对端 Loopback 路由", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.0.12.1/24",
    "ip router isis",
    "exit",
    "router isis",
    "net 49.0001.0000.0000.0001.00",
    "end",
  ]);

  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.0.12.2/24",
    "ip router isis",
    "exit",
    "interface loopback0",
    "ip address 10.10.10.1/32",
    "ip router isis",
    "exit",
    "router isis",
    "net 49.0001.0000.0000.0002.00",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    "show ip route 10.10.10.1/32",
    "10.10.10.1/32",
    1000 * 120,
  );

  testHelper.ExecRetMatchDutA("show ip route 10.10.10.1/32", ["10.10.10.1/32"]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no router isis",
    `interface ${Port.A}`,
    "no ip router isis",
    "no ip address",
    "switchport",
    "end",
  ]);

  testHelper.CleanConfigDutB([
    "configure terminal",
    "no router isis",
    "no interface loopback0",
    `interface ${Port.A}`,
    "no ip router isis",
    "no ip address",
    "switchport",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
