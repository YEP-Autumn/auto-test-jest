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

test("Key Chain 非法 accept-lifetime 时间被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("key chain badkc");
    await dut.safeExec("key 1");
    await dut.safeExec("key-string abc");
    const output = await dut.safeExec("accept-lifetime bad-time");
    await dut.safeExec("exit");
    await dut.safeExec("exit");
    await dut.safeExec("no key chain badkc");
    await dut.safeExec("end");
    return /Invalid input/.test(output);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
