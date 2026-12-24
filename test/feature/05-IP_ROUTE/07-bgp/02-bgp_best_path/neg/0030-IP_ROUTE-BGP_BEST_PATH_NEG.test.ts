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

test("配置 max-paths ebgp/ibgp 为 1 或 65 时设备应拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("router bgp 65001");
    const out0 = await dut.safeExec("max-paths ebgp 1");
    const out1 = await dut.safeExec("max-paths ebgp 65");
    const out2 = await dut.safeExec("max-paths ibgp 1");
    const out3 = await dut.safeExec("max-paths ibgp 65");
    await dut.safeExec("end");
    return (
      /% |Invalid|Malformed/.test(out0) &&
      /% |Invalid|Malformed/.test(out1) &&
      /% |Invalid|Malformed/.test(out2) &&
      /% |Invalid|Malformed/.test(out3)
    );
  });
  testHelper.CleanConfigDutA([
    "configure terminal",
    "no router bgp 65001",
    "end",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config",
    ["router bgp 65001"],
    true,
  );
  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
