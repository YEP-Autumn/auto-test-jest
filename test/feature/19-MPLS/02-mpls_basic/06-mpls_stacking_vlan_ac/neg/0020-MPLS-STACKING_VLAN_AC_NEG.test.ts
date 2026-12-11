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

test("VPWS stacking VLAN AC 拒绝非法 stacking VLAN，合法 vlan 与 flex-vlan-range-group 可配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "mpls l2-circuit v1 200 192.168.11.10 tagged",
    "raw vlan group 1 flex-vlan 10-30",
    `interface ${Port.A}`,
    "switchport mode trunk",
    "end",
  ]);

  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    const hasError = (output: string) => /(^|\n)% /.test(output);

    await dut.safeExec("configure terminal");
    await dut.safeExec(`interface ${Port.A}`);

    const vlanZero = await dut.safeExec(
      "mpls-l2-circuit v1 vlan 100 stacking-vlan 0",
    );
    const vlanMax = await dut.safeExec(
      "mpls-l2-circuit v1 vlan 100 stacking-vlan 4095",
    );
    const rangeZero = await dut.safeExec(
      "mpls-l2-circuit v1 flex-vlan-range-group 1 stacking-vlan 0",
    );
    const rangeMax = await dut.safeExec(
      "mpls-l2-circuit v1 flex-vlan-range-group 1 stacking-vlan 4095",
    );

    const validVlan = await dut.safeExec(
      "mpls-l2-circuit v1 vlan 100 stacking-vlan 200",
    );
    await dut.safeExec("no mpls-l2-circuit v1 vlan 100 stacking-vlan 200");
    await dut.safeExec("switchport mode trunk");
    const validRange = await dut.safeExec(
      "mpls-l2-circuit v1 flex-vlan-range-group 1 stacking-vlan 200",
    );

    await dut.safeExec("end");

    return (
      hasError(vlanZero) &&
      hasError(vlanMax) &&
      hasError(rangeZero) &&
      hasError(rangeMax) &&
      !hasError(validVlan) &&
      !hasError(validRange)
    );
  });

  /** 兜底清理：即使某个命令意外成功，也恢复接口和实例 */
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec(`interface ${Port.A}`);
    await dut.safeExec("no mpls-l2-circuit v1 vlan 100 stacking-vlan 200");
    await dut.safeExec(
      "no mpls-l2-circuit v1 flex-vlan-range-group 1 stacking-vlan 200",
    );
    await dut.safeExec("switchport mode access");
    await dut.safeExec("exit");
    await dut.safeExec("no raw vlan group 1");
    await dut.safeExec("no mpls l2-circuit v1");
    await dut.safeExec("end");
    return true;
  }, true);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
