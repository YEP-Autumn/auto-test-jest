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

test("DNS 支持默认域名与多个域名服务器配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "dns domain example.com",
    "dns server 8.8.8.8",
    "dns server 1.1.1.1",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show dns domain", [
    "Current DNS domain configuration:",
    "example.com",
  ]);
  testHelper.ExecRetMatchDutA("show dns server", [
    "Current DNS name server configuration:",
    "8.8.8.8",
    "1.1.1.1",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no dns server 8.8.8.8",
    "no dns server 1.1.1.1",
    "no dns domain example.com",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
