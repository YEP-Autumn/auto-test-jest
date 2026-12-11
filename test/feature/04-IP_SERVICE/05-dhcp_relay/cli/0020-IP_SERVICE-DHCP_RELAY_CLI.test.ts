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

test("DHCP Relay 支持 Option82 选项、策略与信任配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "dhcp relay information check",
    "dhcp relay information option",
    "dhcp relay information policy drop",
    "dhcp relay information trust-all",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include dhcp relay", [
    "dhcp relay information option",
    "dhcp relay information policy drop",
    "dhcp relay information trust-all",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no dhcp relay information trust-all",
    "no dhcp relay information policy",
    "no dhcp relay information option",
    "no dhcp relay information check",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
