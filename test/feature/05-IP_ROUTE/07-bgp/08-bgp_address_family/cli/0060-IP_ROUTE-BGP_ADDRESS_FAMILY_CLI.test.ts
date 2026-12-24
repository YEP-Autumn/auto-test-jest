import { DutHandle, TestHelper } from "@/utils";
jest.setTimeout(1000 * 60 * 10);
let testHelper: TestHelper;
beforeAll(async () => {
  testHelper = await new TestHelper().init();
});
afterAll(async () => {
  if (testHelper) await testHelper.destroy();
});
test("执行 show ip bgp vpnv4 vrf 后设备应返回对应查询回显", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("ip vrf testvrf");
    await dut.safeExec("rd 1:1");
    await dut.safeExec("exit");
    await dut.safeExec("router bgp 65001");
    await dut.safeExec("address-family ipv4 vrf testvrf");
    await dut.safeExec("neighbor 10.0.12.2 remote-as 65002");
    await dut.safeExec("exit");
    await dut.safeExec("exit");
    await dut.safeExec("end");
    const out = await dut.safeExec("show ip bgp vpnv4 vrf testvrf neighbors");
    return /BGP neighbor is 10\.0\.12\.2/.test(out);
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
