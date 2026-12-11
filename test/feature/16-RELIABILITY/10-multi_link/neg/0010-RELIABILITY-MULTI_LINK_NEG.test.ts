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

test("Multi-Link 非法成员优先级 5 被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec(`interface ${Port.A}`);
    await dut.safeExec("spanning-tree port disable");
    await dut.safeExec("exit");
    await dut.safeExec("multi-link group 2");
    const output = await dut.safeExec(`interface ${Port.A} priority 5`);
    await dut.safeExec("exit");
    await dut.safeExec("no multi-link group 2");
    await dut.safeExec(`interface ${Port.A}`);
    await dut.safeExec("spanning-tree port enable");
    await dut.safeExec("end");
    return /Invalid input/.test(output);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
