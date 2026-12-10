import { DutHandle, TestHelper } from "@/utils";

jest.setTimeout(1000 * 60 * 10);

let testHelper: TestHelper;

beforeAll(async () => {
  testHelper = await new TestHelper().init();
});

afterAll(async () => {
  await testHelper.destroy();
});

test("当前版本不支持 ND RA Guard 命令", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    const raguard = await dut.safeExec("ipv6 nd raguard");
    const nd = await dut.safeExec("nd raguard");
    await dut.safeExec("end");
    return /Invalid input/.test(raguard) && /Invalid input/.test(nd);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
