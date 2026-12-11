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

test("端口隔离组 0 与 17 超出范围被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec(`interface ${Port.A}`);
    const zero = await dut.safeExec("port-isolate group 0");
    const high = await dut.safeExec("port-isolate group 17");
    await dut.safeExec("end");
    return /Invalid input/.test(zero) && /Invalid input/.test(high);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
