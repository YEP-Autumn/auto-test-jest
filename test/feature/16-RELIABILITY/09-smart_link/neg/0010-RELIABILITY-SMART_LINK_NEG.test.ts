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

test("Smart-Link 未配置受保护实例时 group enable 被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec(`interface ${Port.A}`);
    await dut.safeExec("spanning-tree port disable");
    await dut.safeExec("exit");
    await dut.safeExec(`interface ${Port.B}`);
    await dut.safeExec("spanning-tree port disable");
    await dut.safeExec("exit");
    await dut.safeExec("smart-link group 2");
    await dut.safeExec(`interface ${Port.A} master`);
    await dut.safeExec(`interface ${Port.B} slave`);
    const output = await dut.safeExec("group enable");
    await dut.safeExec("exit");
    await dut.safeExec("no smart-link group 2");
    await dut.safeExec(`interface ${Port.A}`);
    await dut.safeExec("spanning-tree port enable");
    await dut.safeExec("exit");
    await dut.safeExec(`interface ${Port.B}`);
    await dut.safeExec("spanning-tree port enable");
    await dut.safeExec("end");
    return /Please configure some protected instances/.test(output);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
