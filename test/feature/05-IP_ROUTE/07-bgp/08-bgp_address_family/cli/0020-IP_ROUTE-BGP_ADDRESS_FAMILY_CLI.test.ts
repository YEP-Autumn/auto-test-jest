import { DutHandle, TestHelper } from "@/utils";
jest.setTimeout(1000 * 60 * 10);
let testHelper: TestHelper;
beforeAll(async () => {
  testHelper = await new TestHelper().init();
});
afterAll(async () => {
  if (testHelper) await testHelper.destroy();
});
test("在地址族视图执行 exit-address-family 后设备应返回路由视图", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("router bgp 65001");
    await dut.safeExec("address-family ipv4 unicast");
    const exitOut = await dut.safeExec("exit-address-family");
    const idOut = await dut.safeExec("bgp router-id 1.1.1.1");
    await dut.safeExec("end");
    return !/% /.test(exitOut) && !/% /.test(idOut);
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
