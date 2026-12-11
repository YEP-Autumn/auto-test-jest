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

test("PFC 支持死锁检测优先级、检测周期与恢复时间", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "priority-flow-control deadlock precision 20",
    `interface ${Port.A}`,
    "priority-flow-control mode on",
    "priority-flow-control enable priority 3",
    "priority-flow-control deadlock priority 3 detect 20 recover 300",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(`show running-config interface ${Port.A}`, [
    "priority-flow-control mode on",
    "priority-flow-control deadlock priority 3 detect 20 recover 300",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no priority-flow-control",
    "exit",
    "no priority-flow-control deadlock precision",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
