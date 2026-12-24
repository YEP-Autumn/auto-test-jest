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

test("配置 21 字符的 route-map 名时设备应拒绝且无残留", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    const out0 = await dut.safeExec(
      "route-map " + "r".repeat(21) + " permit 10",
    );
    const cfg = await dut.safeExec("show running-config");
    await dut.safeExec("end");
    return (
      /% |Invalid|Malformed|characters/.test(out0) &&
      !cfg.includes("r".repeat(21))
    );
  });

  testHelper.CleanConfigDutA(["configure terminal", "end"]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
