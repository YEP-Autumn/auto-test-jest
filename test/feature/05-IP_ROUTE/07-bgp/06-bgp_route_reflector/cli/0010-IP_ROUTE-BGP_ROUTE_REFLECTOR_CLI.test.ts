import { DutHandle, TestHelper } from "@/utils";
jest.setTimeout(1000 * 60 * 10);
let testHelper: TestHelper;
beforeAll(async () => {
  testHelper = await new TestHelper().init();
});
afterAll(async () => {
  if (testHelper) await testHelper.destroy();
});
test("配置 no bgp client-to-client reflection 后设备应写入运行配置，恢复默认后应无残留", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("router bgp 65001");
    const noOut = await dut.safeExec("no bgp client-to-client reflection");
    const cfg1 = await dut.safeExec("show running-config");
    const yesOut = await dut.safeExec("bgp client-to-client reflection");
    const cfg2 = await dut.safeExec("show running-config");
    await dut.safeExec("end");
    return (
      !/% /.test(noOut) &&
      /no bgp client-to-client reflection/.test(cfg1) &&
      !/% /.test(yesOut) &&
      !/no bgp client-to-client reflection/.test(cfg2)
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
  testHelper.ExecRetMatchDutA(
    "show running-config",
    ["no bgp client-to-client reflection"],
    true,
  );
  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
