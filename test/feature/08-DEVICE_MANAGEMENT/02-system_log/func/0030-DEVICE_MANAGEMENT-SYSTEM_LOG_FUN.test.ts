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

test("系统日志支持缓冲区大小、时间戳与模块级别配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "logging buffer 100",
    "logging timestamp iso",
    "logging level module debug",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show logging", [
    "Current logging configuration:",
    "logging buffer 100",
    "logging timestamp iso",
    "logging level module debug",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no logging level module",
    "no logging timestamp",
    "no logging buffer",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
