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

test("执行 clear ip bgp vrf 旧语法设备应拒绝，执行 clear ip bgp * vrf NAME 形式设备应成功", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("ip vrf testvrf");
    await dut.safeExec("rd 1:1");
    await dut.safeExec("exit");
    await dut.safeExec("router bgp 65001");
    await dut.safeExec("exit");
    await dut.safeExec("end");
    const bad = await dut.safeExec("clear ip bgp vrf testvrf");
    const ok = await dut.safeExec("clear ip bgp * vrf testvrf soft");
    return /% |Invalid|Malformed/.test(bad) && !/% /.test(ok);
  });
  testHelper.CleanConfigDutA([
    "configure terminal",
    "no router bgp 65001",
    "no ip vrf testvrf",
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
