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

test("配置 neighbor remote-as 为 0 或 4294967296 时设备应拒绝并保持配置无残留", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("router bgp 65001");
    const out1 = await dut.safeExec("neighbor 10.0.12.2 remote-as 0");
    const out2 = await dut.safeExec("neighbor 10.0.12.2 remote-as 4294967296");
    const cfg = await dut.safeExec("show running-config");
    await dut.safeExec("end");
    return (
      /Malformed bgp|Invalid input/.test(out1) &&
      /Malformed bgp|Invalid input/.test(out2) &&
      !/neighbor 10\.0\.12\.2 remote-as (0|4294967296)/.test(cfg)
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
