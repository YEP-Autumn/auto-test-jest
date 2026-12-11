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

test("NTP 支持带外管理口服务器与单播对端配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ntp server mgmt-if 192.168.100.101",
    "ntp peer 6.6.6.6",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ntp", [
    "Unicast peer:",
    "6.6.6.6(NO_VRF)",
    "192.168.100.101(MANG_VRF)",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include ntp", [
    "ntp peer 6.6.6.6",
    "ntp server mgmt-if 192.168.100.101",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ntp peer 6.6.6.6",
    "no ntp server mgmt-if 192.168.100.101",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
