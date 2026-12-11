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

test("VPWS AC 不支持 stacking-vlan 参数，普通 vlan AC 可配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "mpls l2-circuit t1 200 192.168.11.10 raw",
    "raw vlan group 1 flex-vlan 10-30",
    `interface ${Port.A}`,
    "switchport mode trunk",
    "end",
  ]);

  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec(`interface ${Port.A}`);

    const vlanStacking = await dut.safeExec(
      "mpls-l2-circuit t1 vlan 100 stacking-vlan 300",
    );
    const rangeStacking = await dut.safeExec(
      "mpls-l2-circuit t1 flex-vlan-range-group 1 stacking-vlan 200",
    );
    const plainVlan = await dut.safeExec("mpls-l2-circuit t1 vlan 100");

    await dut.safeExec("end");

    return (
      /Invalid input/.test(vlanStacking) &&
      /Invalid input/.test(rangeStacking) &&
      !/Invalid input/.test(plainVlan)
    );
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no mpls-l2-circuit t1 vlan 100",
    "switchport mode access",
    "exit",
    "no raw vlan group 1",
    "no mpls l2-circuit t1",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
