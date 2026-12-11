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

test("Multi-Link 组支持创建与增强参数查询", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "multi-link group 1",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show multi-link group 1", [
    "Multi-link group 1 information:",
    "The multi-link group was disabled.",
    "Auto-sending:",
    "Auto-timeout:",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include multi-link",
    "multi-link group 1",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no multi-link group 1",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
