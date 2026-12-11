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

test("配置 NTP server 后关联表显示远端地址", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ntp server 10.0.0.6",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ntp associations", [
    "Current NTP associations:",
    "remote           refid",
    "10.0.0.6",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ntp server 10.0.0.6",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
