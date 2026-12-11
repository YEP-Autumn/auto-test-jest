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

test("配置日志服务器地址、级别与设施后 show logging 显示对应配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "logging server enable",
    "logging server address 1.1.1.1",
    "logging server severity debug",
    "logging server facility mail",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show logging", [
    "logging server enable",
    "logging server severity debug",
    "logging server facility mail",
    "logging server address 1.1.1.1",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "logging server disable",
    "no logging server address 1.1.1.1",
    "no logging server severity",
    "no logging server facility",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
