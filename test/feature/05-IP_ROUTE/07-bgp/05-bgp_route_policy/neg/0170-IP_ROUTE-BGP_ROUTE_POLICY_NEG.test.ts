import { DutHandle, TestHelper } from "@/utils";
jest.setTimeout(1000 * 60 * 10);
let testHelper: TestHelper;
beforeAll(async () => {
  testHelper = await new TestHelper().init();
});
afterAll(async () => {
  if (testHelper) await testHelper.destroy();
});
test("配置 41 字符的 prefix-list 名时设备应拒绝且无残留", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    const out0 = await dut.safeExec(
      "ip prefix-list " + "p".repeat(41) + " seq 5 permit 203.0.113.0/24",
    );
    const cfg = await dut.safeExec("show running-config");
    await dut.safeExec("end");
    return (
      /% |Invalid|Malformed|characters|greater than/.test(out0) &&
      !cfg.includes("p".repeat(41))
    );
  });
  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
