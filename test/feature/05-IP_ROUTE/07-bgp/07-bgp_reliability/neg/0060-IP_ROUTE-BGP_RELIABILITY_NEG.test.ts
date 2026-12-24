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

test("配置 neighbor bfd interval minrx 为 2 或 1001 时设备应拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("router bgp 65001 view test1");
    await dut.safeExec("neighbor 10.0.12.2 remote-as 65002");
    const out0 = await dut.safeExec(
      "neighbor 10.0.12.2 bfd interval mintx 100 minrx 2 multiplier 3",
    );
    const out1 = await dut.safeExec(
      "neighbor 10.0.12.2 bfd interval mintx 100 minrx 1001 multiplier 3",
    );
    await dut.safeExec("end");
    return (
      /% |Invalid|Malformed|characters/.test(out0) &&
      /% |Invalid|Malformed|characters/.test(out1)
    );
  });
  testHelper.CleanConfigDutA([
    "configure terminal",
    "no router bgp 65001 view test1",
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
