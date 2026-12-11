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

test("非法 VLAN MAC 上限与非法动作被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("vlan database");
    await dut.safeExec("vlan 4");
    const zero = await dut.safeExec("vlan 4 mac-limit maximum 0");
    const huge = await dut.safeExec("vlan 4 mac-limit maximum 999999");
    const action = await dut.safeExec("vlan 4 mac-limit action invalid");
    await dut.safeExec("no vlan 4");
    await dut.safeExec("exit");
    await dut.safeExec("end");
    return (
      /Invalid input/.test(zero) &&
      /Invalid input/.test(huge) &&
      /Invalid input/.test(action)
    );
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
