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

test("SNMP 服务使能与关闭状态可查询", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "snmp-server enable",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show snmp", "SNMP services: enable");

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no snmp-server enable",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show snmp", "SNMP services: disable");

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
