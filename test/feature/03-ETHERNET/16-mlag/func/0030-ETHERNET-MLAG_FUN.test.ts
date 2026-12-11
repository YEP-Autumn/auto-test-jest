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
test("两台设备通过 peer-link 建立 MLAG 邻居", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "switchport mode trunk",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "ip address 10.0.0.1/24",
    "exit",
    "mlag configuration",
    "peer-address 10.0.0.2",
    `peer-link ${Port.A}`,
    "end",
  ]);

  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "switchport mode trunk",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "ip address 10.0.0.2/24",
    "exit",
    "mlag configuration",
    "peer-address 10.0.0.1",
    `peer-link ${Port.A}`,
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    "show mlag peer",
    "MLAG state = Established",
    1000 * 60,
  );
  testHelper.ReadyCheckDutB(
    "show mlag peer",
    "MLAG state = Established",
    1000 * 60,
  );

  testHelper.ExecRetMatchDutA("show mlag", "MLAG");

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no mlag configuration",
    `interface ${Port.A}`,
    "switchport mode access",
    "exit",
    `interface ${Port.B}`,
    "no ip address",
    "switchport",
    "end",
  ]);

  testHelper.CleanConfigDutB([
    "configure terminal",
    "no mlag configuration",
    `interface ${Port.A}`,
    "switchport mode access",
    "exit",
    `interface ${Port.B}`,
    "no ip address",
    "switchport",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
