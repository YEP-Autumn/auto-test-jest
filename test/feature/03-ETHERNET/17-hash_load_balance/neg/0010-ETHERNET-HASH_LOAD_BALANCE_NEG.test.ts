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

test("非法 HASH 字段名与非法层级被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("hash-field user3");
    const l5 = await dut.safeExec("l5 foo");
    const badL2 = await dut.safeExec("l2 foo");
    await dut.safeExec("exit");
    await dut.safeExec("no hash-field user3");
    await dut.safeExec("end");
    return /Invalid input/.test(l5) && /Invalid input/.test(badL2);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
