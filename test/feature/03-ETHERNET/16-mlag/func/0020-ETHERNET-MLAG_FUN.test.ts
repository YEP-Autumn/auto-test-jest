import { Port, TestHelper } from "@/utils";

jest.setTimeout(1000 * 60 * 10);

let testHelper: TestHelper;

beforeAll(async () => {
  testHelper = await new TestHelper().init();
});

afterAll(async () => {
  if (testHelper) {
    await testHelper.destroy();
  }
});

test("MLAG peer-link 需 trunk 端口并可查询邻居状态", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "switchport mode trunk",
    "switchport trunk allowed vlan all",
    "exit",
    "mlag configuration",
    "peer-address 10.0.0.3",
    `peer-link ${Port.A}`,
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show mlag", [
    new RegExp(`peer-link\\s+: ${Port.A}`),
  ]);
  testHelper.ExecRetMatchDutA("show mlag peer", [
    "MLAG neighbor is 10.0.0.3",
    "MLAG state = Idle",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "mlag configuration",
    "no peer-link",
    "no peer-address",
    "exit",
    "no mlag configuration",
    `interface ${Port.A}`,
    "switchport mode access",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
