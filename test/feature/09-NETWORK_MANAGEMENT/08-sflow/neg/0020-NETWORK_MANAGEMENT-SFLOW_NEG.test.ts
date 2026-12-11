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

test("sFlow counter interval 非法 0/3600 被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("sflow enable");
    const zero = await dut.safeExec("sflow counter interval 0");
    const high = await dut.safeExec("sflow counter interval 3600");
    await dut.safeExec("no sflow enable");
    await dut.safeExec("end");
    return /Invalid input/.test(zero) && /Invalid input/.test(high);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
