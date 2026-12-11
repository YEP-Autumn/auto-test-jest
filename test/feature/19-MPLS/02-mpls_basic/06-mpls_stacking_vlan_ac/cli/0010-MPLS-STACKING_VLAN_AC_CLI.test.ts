import { Port, TestHelper } from "@/utils";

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

test("stacking VLAN AC 支持单 VLAN 与 flex-vlan-range-group 两种配置并在运行配置中回显", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "mpls vpls v1 100",
    "raw vlan group 1 flex-vlan 10-30",
    `interface ${Port.A}`,
    "switchport mode trunk",
    "mpls-vpls v1 vlan 100 stacking-vlan 300",
    "exit",
    `interface ${Port.B}`,
    "switchport mode trunk",
    "mpls-vpls v1 flex-vlan-range-group 1 stacking-vlan 200",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(`show running-config interface ${Port.A}`, [
    "switchport mode trunk",
    "mpls-vpls v1 vlan 100 stacking-vlan 300",
  ]);
  testHelper.ExecRetMatchDutA(`show running-config interface ${Port.B}`, [
    "switchport mode trunk",
    "mpls-vpls v1 flex-vlan-range-group 1 stacking-vlan 200",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no mpls-vpls v1 vlan 100 stacking-vlan 300",
    "switchport mode access",
    "exit",
    `interface ${Port.B}`,
    "no mpls-vpls v1 flex-vlan-range-group 1 stacking-vlan 200",
    "switchport mode access",
    "exit",
    "no raw vlan group 1",
    "no mpls vpls v1",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
