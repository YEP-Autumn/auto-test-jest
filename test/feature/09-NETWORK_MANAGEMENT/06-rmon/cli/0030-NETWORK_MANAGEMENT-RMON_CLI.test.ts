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

test("RMON event 与 history 配置可查询", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "rmon event 1 log",
    `interface ${Port.A}`,
    "rmon collection history 1 buckets 5 interval 10 owner test",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show rmon event", [
    "Event Index = 1",
    "Event type Log",
    "Owner: RMON_SNMP",
  ]);
  testHelper.ExecRetMatchDutA("show rmon history", [
    "History index = 1",
    "Buckets requested = 5",
    "Interval = 10",
    "Owner: test",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no rmon collection history 1",
    "exit",
    "no rmon event 1",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
