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

test("SNMP target-address、notify 与 access 组合配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "snmp-server target-address targ2 param parm2 10.0.0.3 udpport 162 taglist tag2",
    "snmp-server notify notif2 tag tag2",
    "snmp-server access tcacc security-model usm noauth read _all_",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include snmp", [
    "snmp-server target-address targ2 param parm2 10.0.0.3 udpport 162 taglist tag2",
    "snmp-server notify notif2 tag tag2",
    "snmp-server access tcacc security-model usm noauth read _all_",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no snmp-server notify notif2",
    "no snmp-server target-address targ2",
    "no snmp-server access tcacc security-model usm noauth",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
