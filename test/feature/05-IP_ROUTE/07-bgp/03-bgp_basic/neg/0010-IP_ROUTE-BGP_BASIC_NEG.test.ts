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

test("配置 router bgp 的 AS 号为 0 或 4294967296 时设备应拒绝并保持配置无残留", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    const out1 = await dut.safeExec("router bgp 0");
    const out2 = await dut.safeExec("router bgp 4294967296");
    const cfg = await dut.safeExec("show running-config");
    await dut.safeExec("end");
    return (
      /Malformed bgp|Invalid input/.test(out1) &&
      /Malformed bgp|Invalid input/.test(out2) &&
      !/router bgp (0|4294967296)\b/.test(cfg)
    );
  });
  testHelper.CleanConfigDutA(
    [
      "configure terminal",
      "no router bgp 0",
      "no router bgp 4294967296",
      "no router bgp 65001",
      "end",
    ],
    true,
  );
  testHelper.ExecRetMatchDutA("show running-config", ["router bgp 0"], true);
  testHelper.ExecRetMatchDutA(
    "show running-config",
    ["router bgp 4294967296"],
    true,
  );
  testHelper.ExecRetMatchDutA(
    "show running-config",
    ["router bgp 65001"],
    true,
  );

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
