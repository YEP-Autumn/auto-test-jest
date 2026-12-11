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

/**
 *
 *          +--------+
 *          |  DUTA  |--PortA
 *          +--------+
 */

test("支持不同 EVC 使用相同 mapped VLAN 并分别显示映射条目", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 10,20,200",
    "exit",
    "ethernet evc 1",
    "dot1q mapped-vlan 200",
    "exit",
    "ethernet evc 2",
    "dot1q mapped-vlan 200",
    "exit",
    "vlan mapping table vm",
    "raw-vlan 10 evc 1",
    "raw-vlan 20 evc 2",
    "exit",
    `interface ${Port.A}`,
    "switchport",
    "switchport mode trunk",
    "switchport trunk vlan-translation",
    "switchport trunk vlan-translation mapping table vm",
    "switchport trunk allowed vlan all",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show vlan mapping table", [
    new RegExp("vm\\s+1\\s+200\\s+10"),
    new RegExp("\\b2\\s+200\\s+20"),
  ]);
  testHelper.ExecRetMatchDutA("show running-config", [
    "raw-vlan 10 evc 1",
    "raw-vlan 20 evc 2",
  ]);
  testHelper.ExecRetMatchDutA(
    "show vlan mapping table applied-interface",
    new RegExp(`vm\\s+${Port.A}\\s+VLAN Translation`),
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport trunk vlan-translation mapping table",
    "no switchport trunk vlan-translation",
    "switchport mode access",
    "exit",
    "no vlan mapping table vm",
    "no ethernet evc 1",
    "no ethernet evc 2",
    "vlan database",
    "no vlan 10,20,200",
    "exit",
    "end",
  ]);

  await testHelper.startTest();

  expect(testHelper.result()).toBeTruthy();
});
