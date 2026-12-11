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

test("PFC 支持端口使能与优先级 3 的队列级流控", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "priority-flow-control mode on",
    "priority-flow-control enable priority 3",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show priority-flow-control", [
    `${Port.A}`,
    new RegExp(`${Port.A}\\s+on\\s+on\\s+3\\s+3`),
  ]);
  testHelper.ExecRetMatchDutA(`show running-config interface ${Port.A}`, [
    "priority-flow-control mode on",
    "priority-flow-control enable priority 3",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no priority-flow-control",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
