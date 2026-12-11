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

test("NTP 支持认证密钥、trustedkey 与 peer 配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ntp authentication enable",
    "ntp key 1 abc12345",
    "ntp trustedkey 1",
    "ntp peer 10.0.0.4",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include ntp", [
    "ntp key 1 abc12345",
    "ntp trustedkey 1",
    "ntp peer 10.0.0.4",
    "ntp authentication enable",
  ]);
  testHelper.ExecRetMatchDutA("show ntp key", [
    "Current NTP key configuration:",
    "* 1      abc12345",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ntp peer 10.0.0.4",
    "no ntp trustedkey 1",
    "no ntp key 1",
    "ntp authentication disable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
