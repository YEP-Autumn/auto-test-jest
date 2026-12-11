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

test("SNMP 支持团体字、联系人与位置配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "snmp-server community tcpublic read-only",
    "snmp-server system-contact test@example.com",
    "snmp-server system-location lab1",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include snmp", [
    "snmp-server community tcpublic read-only",
    "snmp-server system-contact test@example.com",
    "snmp-server system-location lab1",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no snmp-server system-location",
    "no snmp-server system-contact",
    "no snmp-server community tcpublic",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
