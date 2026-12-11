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

test("VLAN 组不能加入不存在的 VLAN", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("vlan-group tc_vg2");
    const output = await dut.safeExec("member vlan 3999");
    await dut.safeExec("exit");
    await dut.safeExec("no vlan-group tc_vg2");
    await dut.safeExec("end");
    return /Vlan does not exist/.test(output);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
