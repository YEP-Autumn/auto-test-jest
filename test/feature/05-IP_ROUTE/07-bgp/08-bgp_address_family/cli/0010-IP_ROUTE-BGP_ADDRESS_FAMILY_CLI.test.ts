import { DutHandle, TestHelper } from "@/utils";
jest.setTimeout(1000 * 60 * 10);
let testHelper: TestHelper;
beforeAll(async () => {
  testHelper = await new TestHelper().init();
});
afterAll(async () => {
  if (testHelper) await testHelper.destroy();
});
test("配置 address-family ipv4/ipv6/vpnv4/l2vpn evpn 后设备应进入对应视图，退出后应返回路由视图", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("evpn");
    await dut.safeExec("exit");
    await dut.safeExec("router bgp 65001");
    const outs: string[] = [];
    for (const af of [
      "ipv4 unicast",
      "ipv6 unicast",
      "vpnv4 unicast",
      "l2vpn evpn",
    ]) {
      outs.push(await dut.safeExec(`address-family ${af}`));
      outs.push(await dut.safeExec("exit-address-family"));
    }
    await dut.safeExec("end");
    return outs.every((o) => !/% /.test(o));
  });
  testHelper.CleanConfigDutA([
    "configure terminal",
    "no router bgp 65001",
    "no evpn",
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
