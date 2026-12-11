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

test("系统日志支持配置 buffer 大小并显示在 show logging", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "logging buffer 700",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include logging buffer",
    "logging buffer 700",
  );
  testHelper.ExecRetMatchDutA("show logging", "logging buffer 700");

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no logging buffer",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
