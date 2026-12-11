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

test("Hardware Monitor 关闭后事件状态恢复 disable", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "hardware buffer-monitor micro-burst enable",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show hardware buffer-monitor status", [
    "Hardware buffer micro-burst event: enable",
  ]);

  testHelper.ExecConfigDutA([
    "configure terminal",
    "no hardware buffer-monitor micro-burst enable",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show hardware buffer-monitor status", [
    "Hardware buffer micro-burst event: disable",
    "Port       buffer monitor",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
