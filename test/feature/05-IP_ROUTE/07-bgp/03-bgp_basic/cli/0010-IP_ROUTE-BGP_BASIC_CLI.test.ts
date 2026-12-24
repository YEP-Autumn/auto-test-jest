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

test("配置 no bgp default ipv4-unicast 后设备应写入运行配置，恢复默认后应无残留", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("router bgp 65001");
    const onOut = await dut.safeExec("bgp default ipv4-unicast");
    const cfgOn = await dut.safeExec("show running-config");
    const offOut = await dut.safeExec("no bgp default ipv4-unicast");
    const cfgOff = await dut.safeExec("show running-config");
    const restoreOut = await dut.safeExec("bgp default ipv4-unicast");
    const cfgRestore = await dut.safeExec("show running-config");
    await dut.safeExec("end");
    return (
      !/% /.test(onOut) &&
      !/no bgp default ipv4-unicast/.test(cfgOn) &&
      !/% /.test(offOut) &&
      /no bgp default ipv4-unicast/.test(cfgOff) &&
      !/% /.test(restoreOut) &&
      !/no bgp default ipv4-unicast/.test(cfgRestore)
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
