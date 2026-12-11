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

test("配置 NTP 服务器、鉴权 key 与认证后 show ntp 显示对应配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ntp key 1 serverkey",
    "ntp trustedkey 1",
    "ntp server 6.6.6.6 key 1",
    "ntp authentication enable",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ntp", [
    "6.6.6.6",
    "Authentication: enabled",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ntp server 6.6.6.6",
    "no ntp trustedkey 1",
    "no ntp key 1",
    "ntp authentication disable",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ntp", "6.6.6.6", true);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
