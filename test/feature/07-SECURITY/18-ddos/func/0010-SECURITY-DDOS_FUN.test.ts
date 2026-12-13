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
  // clear 后不应再出现非零的 packets number 计数（计数器为空或为 0）。
  testHelper.ExecRetMatchDutA(
    "show ip-intercept statistics",
    /packets number\s*:\s*[1-9]/,
    true,
  );

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
