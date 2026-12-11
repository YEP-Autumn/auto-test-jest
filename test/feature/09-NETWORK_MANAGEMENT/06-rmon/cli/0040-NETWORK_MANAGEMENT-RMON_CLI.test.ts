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

test("RMON event 描述与 history 单桶采样可查询", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "rmon event 3 log description test",
    `interface ${Port.A}`,
    "rmon collection history 3 buckets 1 interval 1 owner test",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show rmon event", [
    "Event Index = 3",
    "Description: test",
    "Event type Log",
  ]);
  testHelper.ExecRetMatchDutA("show rmon history", [
    "History index = 3",
    "Buckets requested = 1",
    "Interval = 1",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no rmon collection history 3",
    "exit",
    "no rmon event 3",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
