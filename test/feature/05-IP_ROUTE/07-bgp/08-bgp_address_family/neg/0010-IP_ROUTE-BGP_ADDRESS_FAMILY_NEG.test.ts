import { DutHandle, TestHelper } from "@/utils";
jest.setTimeout(1000 * 60 * 10);
let testHelper: TestHelper;
beforeAll(async () => {
  testHelper = await new TestHelper().init();
});
afterAll(async () => {
  if (testHelper) await testHelper.destroy();
});
test("配置 16 字符的 VRF 名时设备应拒绝且无残留", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    const out = await dut.safeExec("ip vrf " + "v".repeat(16));
    const cfg = await dut.safeExec("show running-config");
    await dut.safeExec("end");
    return (
      /% |Invalid|Malformed|too long/.test(out) && !cfg.includes("v".repeat(16))
    );
  });
  testHelper.CleanConfigDutA(
    ["configure terminal", "no ip vrf " + "v".repeat(16), "end"],
    true,
  );
  testHelper.ExecRetMatchDutA("show running-config", ["ip vrf"], true);
  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
