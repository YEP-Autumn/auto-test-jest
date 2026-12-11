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

test("SNMP 支持 group、access、target-address 与 engineID", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "snmp-server group tcgrp user tcusr security-model usm",
    "snmp-server access tcgrp security-model usm auth write _all_ read _all_",
    "snmp-server target-address targ1 param parm1 10.0.0.2 taglist tag1",
    "snmp-server engineID 8000000001020304",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include snmp", [
    "snmp-server group tcgrp user tcusr security-model usm",
    "snmp-server access tcgrp security-model usm auth",
    "snmp-server target-address targ1 param parm1 10.0.0.2 taglist tag1",
    "snmp-server engineID 8000000001020304",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no snmp-server target-address targ1",
    "no snmp-server access tcgrp security-model usm auth",
    "no snmp-server group tcgrp user tcusr security-model usm",
    "no snmp-server engineID",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
