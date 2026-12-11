import { DutHandle, Port, TestHelper } from "@/utils";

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

test("非法环路检测间隔 0 与 301 被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec(`interface ${Port.A}`);
    await dut.safeExec("loopback-detect enable");
    const zero = await dut.safeExec("loopback-detect packet-interval 0");
    const high = await dut.safeExec("loopback-detect packet-interval 301");
    await dut.safeExec("no loopback-detect enable");
    await dut.safeExec("end");
    return /Invalid input/.test(zero) && /Invalid input/.test(high);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
