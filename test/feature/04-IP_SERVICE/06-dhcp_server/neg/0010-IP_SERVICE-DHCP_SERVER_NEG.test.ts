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

test("DHCP 地址池 network 前缀长度超过 32 被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("dhcp server");
    await dut.safeExec("dhcp pool negpool");
    const out = await dut.safeExec("network 10.80.0.0/33");
    await dut.safeExec("end");
    await dut.safeExec("configure terminal");
    await dut.safeExec("no dhcp pool negpool");
    await dut.safeExec("no dhcp server");
    await dut.safeExec("end");
    return /Invalid input|Incomplete command/.test(out);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
