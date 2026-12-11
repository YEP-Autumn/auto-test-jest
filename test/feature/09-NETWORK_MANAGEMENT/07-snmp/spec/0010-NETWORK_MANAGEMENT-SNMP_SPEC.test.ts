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

test("SNMP engineID 长度边界校验", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    const short = await dut.safeExec("snmp-server engineID 123");
    await dut.safeExec("snmp-server engineID 800000000102030405060708090A");
    await dut.safeExec("end");
    return /Invalid EngineID length/.test(short);
  });

  testHelper.ExecRetMatchDutA("show running-config | include engineID", [
    "snmp-server engineID 800000000102030405060708090a",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no snmp-server engineID",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
