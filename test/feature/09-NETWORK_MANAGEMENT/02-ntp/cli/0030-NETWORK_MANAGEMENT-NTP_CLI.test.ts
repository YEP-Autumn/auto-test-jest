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

test("NTP 支持多个服务器与 prefer 优先级配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ntp server 10.0.0.1",
    "ntp server 10.0.0.2 prefer",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include ntp", [
    "ntp server 10.0.0.1",
    "ntp server 10.0.0.2 prefer",
  ]);
  testHelper.ExecRetMatchDutA("show ntp status", [
    "Current NTP status:",
    "clock is unsynchronized",
    "stratum",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ntp server 10.0.0.2",
    "no ntp server 10.0.0.1",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
