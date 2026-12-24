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

test("配置不存在的接口名作为 update-source 或 neighbor interface 时设备应拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("router bgp 65001");
    await dut.safeExec("neighbor 10.0.12.2 remote-as 65002");
    const out1 = await dut.safeExec(
      "neighbor 10.0.12.2 update-source no-such-if",
    );
    const out2 = await dut.safeExec("neighbor 10.0.12.2 interface no-such-if");
    await dut.safeExec("end");
    return (
      /Invalid input|Invalid interface name/.test(out1) &&
      /Invalid input|Invalid interface name/.test(out2)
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
