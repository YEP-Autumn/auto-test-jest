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

test("Trunk 端口 native VLAN 作为 PVID 显示为 untagged 成员", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 102",
    "exit",
    `interface ${Port.A}`,
    "switchport mode trunk",
    "switchport trunk native vlan 102",
    "switchport trunk allowed vlan add 102",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(`show running-config interface ${Port.A}`, [
    "switchport mode trunk",
    "switchport trunk native vlan 102",
  ]);
  testHelper.ExecRetMatchDutA(
    "show vlan brief",
    new RegExp(`102\\s+VLAN0102\\s+ACTIVE.*?${Port.A}\\(u\\)`, "s"),
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "switchport trunk allowed vlan remove 102",
    "no switchport trunk native vlan",
    "switchport mode access",
    "exit",
    "vlan database",
    "no vlan 102",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
