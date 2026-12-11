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

test("Hardware Monitor 合法阈值 low 32 high 3200 生效", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "hardware buffer-monitor micro-burst threshold low 32 high 3200",
    "hardware buffer-monitor micro-burst enable",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show hardware buffer-monitor status", [
    "Hardware buffer micro-burst threshold low: 32     high: 3200",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no hardware buffer-monitor micro-burst enable",
    "no hardware buffer-monitor micro-burst threshold",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
