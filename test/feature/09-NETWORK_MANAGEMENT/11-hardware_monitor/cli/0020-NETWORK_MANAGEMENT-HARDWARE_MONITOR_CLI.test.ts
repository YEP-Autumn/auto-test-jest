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

test("Hardware Monitor 支持配置延迟事件阈值", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "hardware latency-monitor threshold event low 64 high 6400",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include hardware latency",
    "hardware latency-monitor threshold event low 64 high 6400",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no hardware latency-monitor threshold event",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
