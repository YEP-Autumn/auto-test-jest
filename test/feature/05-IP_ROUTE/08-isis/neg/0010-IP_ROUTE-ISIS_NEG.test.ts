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

test("IS-IS NET 格式非法被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("router isis");
    const out = await dut.safeExec("net 49.0001.0000.0000.0001.0");
    await dut.safeExec("end");
    await dut.safeExec("configure terminal");
    await dut.safeExec("no router isis");
    await dut.safeExec("end");
    return /Invalid NET|Invalid input/.test(out);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
