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

test("配置 EFD 检测速率与告警目的后 show efd configuration 显示参数", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "efd detect speed 1000",
    "efd notify enable 10.0.0.2 20007",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show efd configuration", [
    "Detect rate                : 1000 Mbps",
    "EFD notify                 : 10.0.0.2 20007",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no efd notify enable",
    "no efd detect speed",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
