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

test("Time-Range 支持周期时间段与绝对时间段配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "time-range tc_periodic",
    "periodic 09:00 daily to 17:00",
    "exit",
    "time-range tc_absolute",
    "absolute start 11:11:00 jun 1 2026 end 00:00:00 may 1 2027",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show time-range tc_periodic", [
    "time-range tc_periodic",
    "periodic 09:00 daily to 17:00",
  ]);
  testHelper.ExecRetMatchDutA("show time-range tc_absolute", [
    "time-range tc_absolute",
    "absolute start 11:11:00 Jun 01 2026 end 00:00:00 May 01 2027",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no time-range tc_periodic",
    "no time-range tc_absolute",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
