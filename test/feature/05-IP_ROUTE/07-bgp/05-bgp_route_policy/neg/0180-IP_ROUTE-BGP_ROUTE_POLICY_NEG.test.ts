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

test("配置非法正则表达式时设备应拒绝且无残留", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    const out0 = await dut.safeExec("ip as-path access-list BAD permit [");
    const out1 = await dut.safeExec("ip community-list expanded BAD permit [");
    const out2 = await dut.safeExec("show ip bgp regexp [");
    const cfg = await dut.safeExec("show running-config");
    await dut.safeExec("end");
    return (
      /% |Invalid|Malformed|Invalid regular/.test(out0) &&
      /% |Invalid|Malformed|Invalid regular/.test(out1) &&
      /% |Invalid|Malformed|Invalid regular/.test(out2) &&
      !/ip as-path access-list BAD/.test(cfg) &&
      !/ip community-list expanded BAD/.test(cfg)
    );
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
