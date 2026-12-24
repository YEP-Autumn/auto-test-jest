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

test("BGP CLI 变体拒绝 AS 号 0", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");

    const out = await dut.safeExec("router bgp 0");
    await dut.safeExec("end");
    return /Malformed bgp|Invalid input/.test(out);
  });

  testHelper.CleanConfigDutA(
    ["configure terminal", "no router bgp 0", "no router bgp 65001", "end"],
    true,
  );
  testHelper.ExecRetMatchDutA("show running-config", ["router bgp 0"], true);
  testHelper.ExecRetMatchDutA(
    "show running-config",
    ["router bgp 65001"],
    true,
  );
  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
