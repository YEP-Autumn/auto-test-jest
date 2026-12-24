import { DutHandle, TestHelper } from "@/utils";
jest.setTimeout(1000 * 60 * 10);
let testHelper: TestHelper;
beforeAll(async () => {
  testHelper = await new TestHelper().init();
});
afterAll(async () => {
  if (testHelper) await testHelper.destroy();
});
test("配置 16 字符或格式非法的 RD 字符串时设备应拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("ip vrf testvrf");
    const out1 = await dut.safeExec("rd 1234567890123456");
    const out2 = await dut.safeExec("rd bad");
    await dut.safeExec("exit");
    await dut.safeExec("no ip vrf testvrf");
    const cfg = await dut.safeExec("show running-config");
    await dut.safeExec("end");
    return (
      /% |Invalid|Malformed/.test(out1) &&
      /% |Invalid|Malformed/.test(out2) &&
      !/ip vrf testvrf/.test(cfg) &&
      !/\brd\s+(1234567890123456|bad)\b/.test(cfg)
    );
  });
  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
