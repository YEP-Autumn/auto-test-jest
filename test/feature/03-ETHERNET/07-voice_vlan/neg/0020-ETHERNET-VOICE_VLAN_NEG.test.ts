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

test("非法 Voice OUI 与第二个 Voice VLAN 被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("vlan database");
    await dut.safeExec("vlan 100");
    await dut.safeExec("exit");
    await dut.safeExec("voice vlan 100");
    const badOui = await dut.safeExec(
      "voice vlan mac-address zzzz.zzzz.zzzz FFFF.FF00.0000 description bad",
    );
    const second = await dut.safeExec("voice vlan 999");
    await dut.safeExec("no voice vlan");
    await dut.safeExec("vlan database");
    await dut.safeExec("no vlan 100");
    await dut.safeExec("exit");
    await dut.safeExec("end");
    return (
      /Invalid MAC address/.test(badOui) && /Only one voice VLAN/.test(second)
    );
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
