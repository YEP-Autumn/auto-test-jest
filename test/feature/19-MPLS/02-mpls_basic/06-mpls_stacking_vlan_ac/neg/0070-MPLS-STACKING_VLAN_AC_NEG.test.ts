import { DutHandle, Port, TestHelper } from "@/utils";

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

/**
 * 需求要求 VPLS stacking AC 只能与 tagged 模式 PW 组合使用。
 */
test("VPLS raw 模式 PW 先配置时，stacking AC 应被拒绝", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "mpls vpls v1 100",
    "vpls-peer 11.11.4.4 raw",
    "exit",
    `interface ${Port.A}`,
    "switchport mode trunk",
    "end",
  ]);

  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    const hasError = (output: string) => /(^|\n)% /.test(output);

    await dut.safeExec("configure terminal");
    await dut.safeExec(`interface ${Port.A}`);
    const rawAc = await dut.safeExec("mpls-vpls v1 vlan 100 stacking-vlan 200");
    await dut.safeExec("end");

    return hasError(rawAc) && /tagged/.test(rawAc);
  });

  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec(`interface ${Port.A}`);
    await dut.safeExec("no mpls-vpls v1 vlan 100 stacking-vlan 200");
    await dut.safeExec("switchport mode access");
    await dut.safeExec("exit");
    await dut.safeExec("no mpls vpls v1");
    await dut.safeExec("end");
    return true;
  }, true);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
