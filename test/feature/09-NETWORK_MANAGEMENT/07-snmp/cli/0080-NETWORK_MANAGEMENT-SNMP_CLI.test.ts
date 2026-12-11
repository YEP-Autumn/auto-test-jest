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

test("SNMP access 支持 read/write/notify 视图组合", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "snmp-server access acc2 security-model usm auth read _all_ write _all_ notify _all_",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include snmp", [
    "snmp-server access acc2 security-model usm auth read _all_ write _all_ notify _all_",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no snmp-server access acc2 security-model usm auth",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
