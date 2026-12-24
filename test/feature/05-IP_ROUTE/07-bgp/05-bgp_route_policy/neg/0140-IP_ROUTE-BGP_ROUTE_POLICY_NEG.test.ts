import { DutHandle, TestHelper } from "@/utils";
jest.setTimeout(1000 * 60 * 10);
let testHelper: TestHelper;
beforeAll(async () => {
  testHelper = await new TestHelper().init();
});
afterAll(async () => {
  if (testHelper) await testHelper.destroy();
});
test("配置 ip community-list 的 AA 或 NN 为 65536 时设备应拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    const out0 = await dut.safeExec("ip community-list 10 permit 65536:1");
    const out1 = await dut.safeExec("ip community-list 10 permit 1:65536");
    const cfg = await dut.safeExec("show running-config");
    await dut.safeExec("end");
    return (
      /% |Invalid|Malformed/.test(out0) &&
      /% |Invalid|Malformed/.test(out1) &&
      !/ip community-list 10 permit 65536/.test(cfg)
    );
  });
  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
