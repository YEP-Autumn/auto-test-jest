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

test("PFC 死锁检测状态与统计命令可查询", async () => {
  testHelper.ExecRetMatchDutA("show priority-flow-control deadlock status", [
    "Time precision:",
    "Packet dispose:",
    "Interface            Cos-value       Detect-time     Recover-time",
  ]);
  testHelper.ExecRetMatchDutA(
    "show priority-flow-control deadlock statistics",
    ["Interface            Cos-value       Count"],
  );

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
