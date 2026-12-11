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

test("VLAN-Group 成员 VLAN 5000 越界被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("vlan-group vgneg");
    const out = await dut.safeExec("member vlan 5000");
    await dut.safeExec("end");
    await dut.safeExec("configure terminal");
    await dut.safeExec("no vlan-group vgneg");
    await dut.safeExec("end");
    return /Invalid input|Invalid VLAN/.test(out);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
