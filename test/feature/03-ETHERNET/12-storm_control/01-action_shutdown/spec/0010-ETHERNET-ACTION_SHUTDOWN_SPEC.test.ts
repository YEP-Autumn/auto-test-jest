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

test("Storm-Control level 0 与 pps 0 边界可配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "storm-control broadcast level 0",
    "storm-control broadcast pps 0",
    "storm-control action shutdown",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(`show running-config interface ${Port.A}`, [
    "storm-control broadcast pps 0",
    "storm-control action shutdown",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no storm-control broadcast",
    "no storm-control action",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
