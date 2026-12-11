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

test("非 trunk 端口配置 MLAG peer-link 被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("mlag configuration");
    const output = await dut.safeExec(`peer-link ${Port.A}`);
    await dut.safeExec("exit");
    await dut.safeExec("no mlag configuration");
    await dut.safeExec("end");
    return /not a trunk port/.test(output);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
