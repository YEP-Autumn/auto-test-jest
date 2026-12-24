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

test("配置非法 IPv4 地址、非法前缀或掩码长度时设备应拒绝且无残留", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("router bgp 65001");
    const out1 = await dut.safeExec("neighbor 999.1.1.1 remote-as 65002");
    const out2 = await dut.safeExec("network 203.0.113.0/33");
    const cfg = await dut.safeExec("show running-config");
    await dut.safeExec("end");
    return (
      /% |Invalid|Malformed|peer-group/.test(out1) &&
      /Invalid input|Invalid|Malformed/.test(out2) &&
      !/neighbor 999\.1\.1\.1/.test(cfg) &&
      !/network 203\.0\.113\.0\/33/.test(cfg)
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
