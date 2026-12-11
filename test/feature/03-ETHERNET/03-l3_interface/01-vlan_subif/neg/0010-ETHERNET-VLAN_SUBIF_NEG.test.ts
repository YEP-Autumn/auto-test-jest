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

test("VLAN 子接口 dot1q termination vid 超出 1-4094 被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec(`interface ${Port.A}`);
    await dut.safeExec("no switchport");
    await dut.safeExec(`interface ${Port.A}.1`);
    const out = await dut.safeExec("dot1q termination vid 5000");
    await dut.safeExec("end");
    await dut.safeExec("configure terminal");
    await dut.safeExec(`no interface ${Port.A}.1`);
    await dut.safeExec(`interface ${Port.A}`);
    await dut.safeExec("switchport");
    await dut.safeExec("end");
    return /Invalid input|Incomplete command/.test(out);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
