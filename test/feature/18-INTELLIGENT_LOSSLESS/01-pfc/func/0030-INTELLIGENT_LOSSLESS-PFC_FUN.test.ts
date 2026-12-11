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

test("PFC 统计显示端口 RxPause/TxPause 计数", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "priority-flow-control mode on",
    "priority-flow-control enable priority 3",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show priority-flow-control statistics", [
    "Port               RxPause          TxPause",
    `${Port.A}`,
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
