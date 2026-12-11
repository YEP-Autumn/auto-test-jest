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

test("超长 VLAN 名称被设备拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("vlan database");
    await dut.safeExec("vlan 104");
    const output = await dut.safeExec(
      "vlan 104 name THIS_NAME_IS_TOO_LONG_FOR_A_VLAN_1234567890",
    );
    await dut.safeExec("no vlan 104");
    await dut.safeExec("exit");
    await dut.safeExec("end");
    return /Invalid input|too long|Invalid name|length should not exceed/.test(
      output,
    );
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
