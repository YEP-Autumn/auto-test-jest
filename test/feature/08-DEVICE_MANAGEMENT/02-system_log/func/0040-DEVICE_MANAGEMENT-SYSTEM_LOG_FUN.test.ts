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

test("系统日志支持配置远程服务器地址", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "logging server address 10.0.0.1",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show logging", ["logging server", "10.0.0.1"]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no logging server address 10.0.0.1",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
