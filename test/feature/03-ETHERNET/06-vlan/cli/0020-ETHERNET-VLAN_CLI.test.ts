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

test("配置 VLAN 名称与 Trunk 允许列表后显示对应 VLAN 和端口标记", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 100",
    "vlan 100 name test_vlan",
    "exit",
    `interface ${Port.A}`,
    "switchport mode trunk",
    "switchport trunk allowed vlan add 100",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(`show running-config interface ${Port.A}`, [
    "switchport mode trunk",
    "switchport trunk allowed vlan add 100",
  ]);

  testHelper.ExecRetMatchDutA(
    "show vlan brief",
    new RegExp(`100\\s+test_vlan\\s+ACTIVE.*?${Port.A}\\(t\\)`, "s"),
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "switchport trunk allowed vlan remove 100",
    "switchport mode access",
    "exit",
    "vlan database",
    "no vlan 100",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
