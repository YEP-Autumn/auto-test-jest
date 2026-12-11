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

test("COPP 非法 CIR 999999999 被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("control-plane access-list cp4");
    await dut.safeExec("permit exception any");
    await dut.safeExec("exit");
    await dut.safeExec("class-map type control-plane cm4");
    await dut.safeExec("match access-group cp4");
    await dut.safeExec("exit");
    await dut.safeExec("policy-map type control-plane pm4");
    await dut.safeExec("class type control-plane cm4");
    const output = await dut.safeExec("police cir 999999999");
    await dut.safeExec("end");
    await dut.safeExec("configure terminal");
    await dut.safeExec("no policy-map pm4");
    await dut.safeExec("no class-map cm4");
    await dut.safeExec("no control-plane access-list cp4");
    await dut.safeExec("end");
    return /Invalid input/.test(output);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
