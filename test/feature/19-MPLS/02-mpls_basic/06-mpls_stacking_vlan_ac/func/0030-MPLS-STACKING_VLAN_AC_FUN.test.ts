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

test("VPWS stacking AC 与 tagged PW 在 AC 先配置和 PW 先配置两种顺序下均可建立", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "switchport mode trunk",
    "mpls-l2-circuit v1 vlan 100 stacking-vlan 200",
    "exit",
    "mpls l2-circuit v1 200 192.168.11.10 tagged",
    `interface ${Port.B}`,
    "switchport mode trunk",
    "exit",
    "mpls l2-circuit v2 201 192.168.11.10 tagged",
    `interface ${Port.B}`,
    "mpls-l2-circuit v2 vlan 200 stacking-vlan 300",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(`show running-config interface ${Port.A}`, [
    "switchport mode trunk",
    "mpls-l2-circuit v1 vlan 100 stacking-vlan 200",
  ]);
  testHelper.ExecRetMatchDutA(`show running-config interface ${Port.B}`, [
    "switchport mode trunk",
    "mpls-l2-circuit v2 vlan 200 stacking-vlan 300",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no mpls-l2-circuit v1 vlan 100 stacking-vlan 200",
    "switchport mode access",
    "exit",
    `interface ${Port.B}`,
    "no mpls-l2-circuit v2 vlan 200 stacking-vlan 300",
    "switchport mode access",
    "exit",
    "no mpls l2-circuit v1",
    "no mpls l2-circuit v2",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
