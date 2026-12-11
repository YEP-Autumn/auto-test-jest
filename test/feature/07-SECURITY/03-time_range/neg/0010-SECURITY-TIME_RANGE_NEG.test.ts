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

test("time-range 周期时间小时 25 非法被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("time-range negtr");
    const out = await dut.safeExec("periodic 25:00 daily to 18:00");
    await dut.safeExec("end");
    await dut.safeExec("configure terminal");
    await dut.safeExec("no time-range negtr");
    await dut.safeExec("end");
    return /Invalid input/.test(out);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
