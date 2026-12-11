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

test("VPWS stacking VLAN AC 支持 vlan 与 flex-vlan-range-group 配置并在运行配置中回显", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "mpls l2-circuit v1 200 192.168.11.10 tagged",
    "raw vlan group 1 flex-vlan 10-30",
    `interface ${Port.A}`,
    "switchport mode trunk",
    "mpls-l2-circuit v1 vlan 100 stacking-vlan 200",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(`show running-config interface ${Port.A}`, [
    "switchport mode trunk",
    "mpls-l2-circuit v1 vlan 100 stacking-vlan 200",
  ]);

  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no mpls-l2-circuit v1 vlan 100 stacking-vlan 200",
    "switchport mode trunk",
    "mpls-l2-circuit v1 flex-vlan-range-group 1 stacking-vlan 200",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(`show running-config interface ${Port.A}`, [
    "mpls-l2-circuit v1 flex-vlan-range-group 1 stacking-vlan 200",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no mpls-l2-circuit v1 flex-vlan-range-group 1 stacking-vlan 200",
    "switchport mode access",
    "exit",
    "no raw vlan group 1",
    "no mpls l2-circuit v1",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
