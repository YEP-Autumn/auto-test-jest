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

test("合法 tunnel-dmac 可配置，非法目的 MAC 被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("l2protocol enable");
    const good = await dut.safeExec("l2protocol tunnel-dmac 0100.0ccd.cdd0");
    const bad = await dut.safeExec("l2protocol tunnel-dmac 0180.c200.0004");
    await dut.safeExec("no l2protocol tunnel-dmac");
    await dut.safeExec("no l2protocol enable");
    await dut.safeExec("end");
    return !/Invalid|Can't set MAC/.test(good) && /Can't set MAC/.test(bad);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
