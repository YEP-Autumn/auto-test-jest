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

test("支持配置双层 raw-vlan 映射并在映射表中显示", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 100,200,400",
    "exit",
    "ethernet evc 2",
    "dot1q mapped-vlan 400",
    "exit",
    "vlan mapping table vm",
    "raw-vlan 100 200 evc 2",
    "exit",
    `interface ${Port.A}`,
    "switchport",
    "switchport mode trunk",
    "switchport trunk vlan-translation",
    "switchport trunk vlan-translation mapping table vm",
    "switchport trunk allowed vlan all",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show vlan mapping table",
    new RegExp("vm\\s+2\\s+400\\s+200\\(100\\)"),
  );
  testHelper.ExecRetMatchDutA("show running-config", [
    "raw-vlan 100 200 evc 2",
    "dot1q mapped-vlan 400",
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
    "no ethernet evc 2",
    "vlan database",
    "no vlan 100,200,400",
    "exit",
    "end",
  ]);

  await testHelper.startTest();

  expect(testHelper.result()).toBeTruthy();
});
