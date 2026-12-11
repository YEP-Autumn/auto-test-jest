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

test("非法 errdisable 恢复间隔与非法检测原因被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    const zero = await dut.safeExec("errdisable recovery interval 0");
    const huge = await dut.safeExec("errdisable recovery interval 999999");
    const reason = await dut.safeExec("errdisable detect reason bad-reason");
    await dut.safeExec("end");
    return (
      /Invalid input/.test(zero) &&
      /Invalid input/.test(huge) &&
      /Invalid input/.test(reason)
    );
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
