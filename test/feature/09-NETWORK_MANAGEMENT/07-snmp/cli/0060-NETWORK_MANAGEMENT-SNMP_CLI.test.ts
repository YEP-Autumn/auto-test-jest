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

test("SNMP 支持 notify 与 context 配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "snmp-server notify notif1 tag tag1",
    "snmp-server context ctx1",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include snmp", [
    "snmp-server context ctx1",
    "snmp-server notify notif1 tag tag1",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no snmp-server notify notif1",
    "no snmp-server context ctx1",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
