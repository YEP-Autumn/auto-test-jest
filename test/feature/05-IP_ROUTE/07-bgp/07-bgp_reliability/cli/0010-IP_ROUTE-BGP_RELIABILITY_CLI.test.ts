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

test("配置 no bgp fast-external-failover 后设备应写入运行配置，恢复默认后应无残留", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("router bgp 65001");
    const onOut = await dut.safeExec("bgp fast-external-failover");
    const cfgOn = await dut.safeExec("show running-config");
    const offOut = await dut.safeExec("no bgp fast-external-failover");
    const cfgOff = await dut.safeExec("show running-config");
    const restoreOut = await dut.safeExec("bgp fast-external-failover");
    const cfgRestore = await dut.safeExec("show running-config");
    await dut.safeExec("end");
    return (
      !/% /.test(onOut) &&
      !/no bgp fast-external-failover/.test(cfgOn) &&
      !/% /.test(offOut) &&
      /no bgp fast-external-failover/.test(cfgOff) &&
      !/% /.test(restoreOut) &&
      !/no bgp fast-external-failover/.test(cfgRestore)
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
