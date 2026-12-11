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

test("非法 VRF RD 被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("ip vrf vpn_bad");
    const output = await dut.safeExec("rd 999999999999:1");
    await dut.safeExec("exit");
    await dut.safeExec("no ip vrf vpn_bad");
    await dut.safeExec("end");
    return /Invalid input|Malformed argument/.test(output);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
