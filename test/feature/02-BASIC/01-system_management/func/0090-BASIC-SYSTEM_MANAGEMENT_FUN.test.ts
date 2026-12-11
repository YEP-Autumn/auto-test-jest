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

test("show logging 显示日志缓冲、级别与服务器配置", async () => {
  testHelper.ExecRetMatchDutA("show logging", [
    "Current logging configuration:",
    "logging buffer",
    "logging level file",
    "logging server severity",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
