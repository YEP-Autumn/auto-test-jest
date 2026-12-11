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

test("时区支持负偏移与分钟偏移", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "clock set timezone Canada minus 3 30",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show clock detail", [
    "Canada",
    "(UTC - 03:30:00)",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no clock set timezone",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
