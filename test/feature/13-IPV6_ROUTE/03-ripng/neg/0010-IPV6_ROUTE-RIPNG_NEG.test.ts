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

test("非法 RIPng 定时器参数被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("ipv6 enable");
    await dut.safeExec("router ipv6 rip");
    const output = await dut.safeExec("timers basic 0 0 0");
    await dut.safeExec("exit");
    await dut.safeExec("no router ipv6 rip");
    await dut.safeExec("no ipv6 enable");
    await dut.safeExec("end");
    return /Invalid input/.test(output);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
