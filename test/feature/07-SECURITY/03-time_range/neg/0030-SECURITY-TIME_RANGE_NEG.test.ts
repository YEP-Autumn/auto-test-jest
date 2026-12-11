import { DutHandle, TestHelper } from "@/utils";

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

test("Time-Range 绝对时间开始晚于结束被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("time-range tra");
    const output = await dut.safeExec(
      "absolute start 00:00:00 jan 1 2026 end 00:00:00 jan 1 2025",
    );
    await dut.safeExec("exit");
    await dut.safeExec("no time-range tra");
    await dut.safeExec("end");
    return /The start time is later than end time/.test(output);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
