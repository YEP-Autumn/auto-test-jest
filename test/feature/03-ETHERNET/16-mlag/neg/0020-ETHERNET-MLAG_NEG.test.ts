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

test("MLAG 非法 peer-address 与 peer-link 被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("mlag configuration");
    const badAddr = await dut.safeExec("peer-address 300.1.1.1");
    const badLink = await dut.safeExec("peer-link eth-0-99");
    await dut.safeExec("end");
    await dut.safeExec("configure terminal");
    await dut.safeExec("no mlag configuration");
    await dut.safeExec("end");
    return (
      /Invalid input/.test(badAddr) &&
      /Invalid input|not exist|Invalid/.test(badLink)
    );
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
