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

test("LLDP msg-tx-hold 非法 0 与 256 被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("lldp enable");
    const zero = await dut.safeExec("lldp msg-tx-hold 0");
    const high = await dut.safeExec("lldp msg-tx-hold 256");
    await dut.safeExec("lldp disable");
    await dut.safeExec("end");
    return /Invalid input/.test(zero) && /Invalid input/.test(high);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
