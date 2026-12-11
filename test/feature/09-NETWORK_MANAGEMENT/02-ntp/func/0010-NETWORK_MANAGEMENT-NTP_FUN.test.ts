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

test("clear ntp statistics 后计数与重置时间归零", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    const output = await dut.safeExec("clear ntp statistics");
    return !/Invalid|error/i.test(output);
  }, true);

  testHelper.ExecRetMatchDutA("show ntp statistics", [
    /time since reset\s+:\d+/,
    "packets sent         :0",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
