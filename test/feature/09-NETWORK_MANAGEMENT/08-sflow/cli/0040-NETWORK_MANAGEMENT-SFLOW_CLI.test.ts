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

test("sFlow 端口采样率配置在 show sflow 中显示", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("sflow enable");
    await dut.safeExec(`interface ${Port.A}`);
    await dut.safeExec("sflow flow-sampling rate 2048");
    await dut.safeExec("end");
    return true;
  });

  testHelper.ExecRetMatchDutA("show sflow", [`${Port.A}`, "2048"]);

  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("no sflow enable");
    await dut.safeExec("end");
    return true;
  }, true);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
