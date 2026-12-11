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

test("超范围规则编号与非法 MAC 规则被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("vlan database");
    await dut.safeExec("vlan 100");
    await dut.safeExec("exit");
    const ruleId = await dut.safeExec(
      "vlan classifier rule 5000 ip 1.1.1.1 vlan 100",
    );
    const badMac = await dut.safeExec(
      "vlan classifier rule 6 mac bad.mac vlan 100",
    );
    await dut.safeExec("vlan database");
    await dut.safeExec("no vlan 100");
    await dut.safeExec("exit");
    await dut.safeExec("end");
    return (
      /Invalid input/.test(ruleId) &&
      /Unable to translate MAC address|Invalid input/.test(badMac)
    );
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
