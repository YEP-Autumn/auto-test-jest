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

test("Smart-Link 配置受保护实例后可 group enable", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "spanning-tree port disable",
    "exit",
    `interface ${Port.B}`,
    "spanning-tree port disable",
    "exit",
    "smart-link group 1",
    "protected mstp instance 0",
    `interface ${Port.A} master`,
    `interface ${Port.B} slave`,
    "restore enable",
    "group enable",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show smart-link group 1", [
    "The smart-link group was enabled.",
    "Protected instance:0",
    `MASTER ${Port.A}`,
    `SLAVE  ${Port.B}`,
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "smart-link group 1",
    "no group enable",
    "no restore enable",
    "no interface all",
    "no protected mstp instance 0",
    "exit",
    "no smart-link group 1",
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
