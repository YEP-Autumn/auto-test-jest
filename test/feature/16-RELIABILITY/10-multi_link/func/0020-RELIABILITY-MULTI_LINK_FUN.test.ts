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

test("Multi-Link 支持按优先级绑定成员端口", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "spanning-tree port disable",
    "exit",
    `interface ${Port.B}`,
    "spanning-tree port disable",
    "exit",
    "multi-link group 1",
    `interface ${Port.A} priority 1`,
    `interface ${Port.B} priority 2`,
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show multi-link group 1", [
    "Multi-link group 1 information:",
    `PRI1   ${Port.A}`,
    `PRI2   ${Port.B}`,
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "multi-link group 1",
    "no interface all",
    "exit",
    "no multi-link group 1",
    `interface ${Port.A}`,
    "spanning-tree port enable",
    "exit",
    `interface ${Port.B}`,
    "spanning-tree port enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
