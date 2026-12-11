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

test("Smart-Link 组支持创建与状态查询", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "smart-link group 1",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show smart-link group 1", [
    "Smart-link group 1 information:",
    "The smart-link group was disabled.",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include smart-link",
    "smart-link group 1",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no smart-link group 1",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
