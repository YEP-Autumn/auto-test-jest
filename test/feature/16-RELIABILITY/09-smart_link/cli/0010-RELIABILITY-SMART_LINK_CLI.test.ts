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

test("配置 Smart-Link TCN 参数后运行配置包含对应条目", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "smart-link tcn enable",
    "smart-link tcn query-count 3",
    "smart-link tcn query-interval 30",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include smart-link", [
    "smart-link tcn enable",
    "smart-link tcn query-count 3",
    "smart-link tcn query-interval 30",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no smart-link tcn query-interval",
    "no smart-link tcn query-count",
    "no smart-link tcn enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
