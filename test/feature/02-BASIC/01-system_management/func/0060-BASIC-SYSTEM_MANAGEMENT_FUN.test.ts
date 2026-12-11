import { TestHelper } from "@/utils";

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

test("show clock detail 与 NTP 状态显示时钟源信息", async () => {
  testHelper.ExecRetMatchDutA(
    "show clock detail",
    new RegExp("UTC|\\+\\d{2}:\\d{2}"),
  );

  testHelper.ExecRetMatchDutA("show ntp status", [
    "Current NTP status:",
    "clock is unsynchronized",
    "stratum",
    "reference time",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
