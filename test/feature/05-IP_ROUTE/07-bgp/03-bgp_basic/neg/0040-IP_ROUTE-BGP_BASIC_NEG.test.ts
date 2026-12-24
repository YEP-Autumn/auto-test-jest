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

test("配置 neighbor ebgp-multihop 跳数为 0 或 256 时设备应拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("router bgp 65001");
    await dut.safeExec("neighbor 10.0.12.2 remote-as 65002");
    const out1 = await dut.safeExec("neighbor 10.0.12.2 ebgp-multihop 0");
    const out2 = await dut.safeExec("neighbor 10.0.12.2 ebgp-multihop 256");
    await dut.safeExec("end");
    return /Invalid input/.test(out1) && /Invalid input/.test(out2);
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
