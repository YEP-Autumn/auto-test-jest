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
test("两台设备通过 LACP active 模式协商形成聚合组", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "channel-group 1 mode active",
    "end",
  ]);

  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "channel-group 1 mode active",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    "show lacp internal",
    new RegExp(`${Port.A}\\s+.+\\s+bndl`),
    1000 * 30,
  );
  testHelper.ReadyCheckDutB(
    "show lacp internal",
    new RegExp(`${Port.A}\\s+.+\\s+bndl`),
    1000 * 30,
  );

  testHelper.ExecRetMatchDutA("show lacp neighbor", `${Port.A}`);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no channel-group",
    "end",
  ]);

  testHelper.CleanConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "no channel-group",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
