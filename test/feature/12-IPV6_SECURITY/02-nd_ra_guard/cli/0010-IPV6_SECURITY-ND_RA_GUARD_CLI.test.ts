import { DutHandle, TestHelper } from "@/utils";

jest.setTimeout(1000 * 60 * 10);

let testHelper: TestHelper;

beforeAll(async () => {
  testHelper = await new TestHelper().init();
});

afterAll(async () => {
  await testHelper.destroy();
});

test("无 ND RA Guard 使能命令时运行配置不产生残留", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("ipv6 nd raguard enable");
    await dut.safeExec("end");
    return true;
  }, true);

  testHelper.ExecRetMatchDutA(
    "show running-config | include raguard",
    "raguard",
    true,
  );

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
