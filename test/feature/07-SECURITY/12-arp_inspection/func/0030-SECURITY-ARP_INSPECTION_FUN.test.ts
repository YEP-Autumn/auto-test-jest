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

test("ARP Inspection 支持仅开启目的 MAC 校验", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip arp inspection validate dst-mac",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ip arp inspection", [
    "Source Mac Validation      : Disabled",
    "Destination Mac Validation : Enabled",
    "IP Address Validation      : Disabled",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ip arp inspection validate dst-mac",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
