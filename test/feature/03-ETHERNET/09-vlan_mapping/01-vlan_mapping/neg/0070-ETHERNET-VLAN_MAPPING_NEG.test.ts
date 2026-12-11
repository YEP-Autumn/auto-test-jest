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

test("dot1q mapped-vlan 超出 1-4094 被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("ethernet evc 1");
    const out = await dut.safeExec("dot1q mapped-vlan 5000");
    await dut.safeExec("end");
    await dut.safeExec("configure terminal");
    await dut.safeExec("no ethernet evc 1");
    await dut.safeExec("end");
    return /Invalid input|Incomplete command/.test(out);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
