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

test("非法 policer CIR 999999999 被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("class-map type qos cm_bad");
    await dut.safeExec("match cos 1");
    await dut.safeExec("exit");
    await dut.safeExec("policy-map type qos pm_bad");
    await dut.safeExec("class type qos cm_bad");
    const output = await dut.safeExec("policer color-blind cir 999999999");
    await dut.safeExec("end");
    await dut.safeExec("configure terminal");
    await dut.safeExec("no policy-map pm_bad");
    await dut.safeExec("no class-map cm_bad");
    await dut.safeExec("end");
    return /Invalid input/.test(output);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
