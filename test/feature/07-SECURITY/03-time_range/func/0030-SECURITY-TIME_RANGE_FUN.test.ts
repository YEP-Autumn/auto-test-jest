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

test("Time-Range 支持多条周期规则并存", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "time-range tr2",
    "periodic 08:00 weekdays to 18:00",
    "periodic 10:00 weekend to 16:00",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show time-range tr2", [
    "time-range tr2",
    "periodic 08:00 weekdays to 18:00",
    "periodic 10:00 weekend to 16:00",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no time-range tr2",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
