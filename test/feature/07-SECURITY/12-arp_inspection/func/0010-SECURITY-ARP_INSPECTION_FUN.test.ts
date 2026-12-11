import { Port, TestHelper } from "@/utils";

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

test("ARP Inspection 支持源/目的 MAC 与 IP 三重校验开关", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip arp inspection validate src-mac dst-mac ip",
    `interface ${Port.A}`,
    "ip arp inspection trust",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ip arp inspection", [
    "Source Mac Validation      : Enabled",
    "Destination Mac Validation : Enabled",
    "IP Address Validation      : Enabled",
  ]);
  testHelper.ExecRetMatchDutA("show ip arp inspection interface", [
    new RegExp(`${Port.A}\\s+trusted`),
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no ip arp inspection trust",
    "exit",
    "no ip arp inspection validate src-mac",
    "no ip arp inspection validate dst-mac",
    "no ip arp inspection validate ip",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
