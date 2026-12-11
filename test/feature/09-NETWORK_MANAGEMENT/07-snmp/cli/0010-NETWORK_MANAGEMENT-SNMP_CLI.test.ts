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

test("使能 SNMP 并配置 view 与 community 后运行配置包含对应条目", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "snmp-server enable",
    "snmp-server view DUT included 1.1.1",
    "snmp-server community public read-write view DUT",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include snmp", [
    "snmp-server enable",
    "snmp-server view DUT included",
    "snmp-server community public read-write view DUT",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no snmp-server community public",
    "no snmp-server view DUT",
    "no snmp-server enable",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include snmp",
    "snmp-server community public",
    true,
  );

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
