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

test("L2 Ping 响应非法子命令被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec(`interface ${Port.A}`);
    const out = await dut.safeExec("l2 ping response bogus");
    await dut.safeExec("end");
    return /Invalid input/.test(out);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
