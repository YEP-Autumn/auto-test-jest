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

test("接口创建 RMON 统计与历史采集后 show rmon 可查询到条目", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "rmon collection stats 1 owner test",
    "rmon collection history 1 buckets 100 interval 1000 owner test",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show rmon statistics", [
    "Rmon collection index 1",
    "Owner: test",
  ]);

  testHelper.ExecRetMatchDutA("show rmon history", [
    "History index = 1",
    "Interval = 1000",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no rmon collection stats 1",
    "no rmon collection history 1",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
