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

test("非法聚合组编号 64 被设备拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec(`interface ${Port.A}`);
    const staticOut = await dut.safeExec("static-channel-group 64");
    const lacpOut = await dut.safeExec("channel-group 64 mode active");
    await dut.safeExec("end");
    return /Invalid input/.test(staticOut) && /Invalid input/.test(lacpOut);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
