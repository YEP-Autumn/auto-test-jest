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

test("stacking VLAN 0/4095 被拒绝，合法 stacking VLAN 可配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "mpls vpls v1 100",
    "raw vlan group 1 flex-vlan 10-30",
    `interface ${Port.A}`,
    "switchport mode trunk",
    "end",
  ]);

  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec(`interface ${Port.A}`);

    const vlanZero = await dut.safeExec(
      "mpls-vpls v1 vlan 100 stacking-vlan 0",
    );
    const vlanMax = await dut.safeExec(
      "mpls-vpls v1 vlan 100 stacking-vlan 4095",
    );
    const rangeZero = await dut.safeExec(
      "mpls-vpls v1 flex-vlan-range-group 1 stacking-vlan 0",
    );
    const rangeMax = await dut.safeExec(
      "mpls-vpls v1 flex-vlan-range-group 1 stacking-vlan 4095",
    );
    const valid = await dut.safeExec("mpls-vpls v1 vlan 100 stacking-vlan 300");

    await dut.safeExec("end");

    return (
      /Invalid input/.test(vlanZero) &&
      /Invalid input/.test(vlanMax) &&
      /Invalid input/.test(rangeZero) &&
      /Invalid input/.test(rangeMax) &&
      !/Invalid input/.test(valid)
    );
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no mpls-vpls v1 vlan 100 stacking-vlan 300",
    "switchport mode access",
    "exit",
    "no raw vlan group 1",
    "no mpls vpls v1",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
