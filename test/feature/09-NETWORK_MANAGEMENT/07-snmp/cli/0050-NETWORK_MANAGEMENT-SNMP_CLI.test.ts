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

test("SNMP 支持 read-write 团体字并可删除", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "snmp-server community tcpriv read-write",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include community",
    "snmp-server community tcpriv read-write",
  );

  testHelper.ExecConfigDutA([
    "configure terminal",
    "no snmp-server community tcpriv",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include community",
    "snmp-server community tcpriv",
    true,
  );

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
