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

test("Hardware Monitor micro-burst 使能与默认阈值显示", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "hardware buffer-monitor micro-burst enable",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show hardware buffer-monitor status", [
    "Hardware buffer micro-burst event: enable",
    new RegExp("threshold low:\\s+\\d+\\s+high:\\s+\\d+"),
    "Port       buffer monitor",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no hardware buffer-monitor micro-burst enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
