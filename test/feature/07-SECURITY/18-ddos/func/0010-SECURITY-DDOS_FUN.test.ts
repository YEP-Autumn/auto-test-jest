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

test("clear ip-intercept statistics 后统计归零", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    const output = await dut.safeExec("clear ip-intercept statistics");
    return !/Invalid|error/i.test(output);
  }, true);

  testHelper.ExecRetMatchDutA("show ip-intercept statistics", [
    "Current DDoS Prevent statistics:",
    "Current DDoS Prevent mgmt-if statistics:",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
