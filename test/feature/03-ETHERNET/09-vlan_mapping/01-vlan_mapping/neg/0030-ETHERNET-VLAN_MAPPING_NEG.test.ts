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

test("含 raw-vlan untagged 的映射表不能应用到 trunk VLAN 转换接口", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 200",
    "exit",
    "ethernet evc 1",
    "dot1q mapped-vlan 200",
    "exit",
    "vlan mapping table vm",
    "raw-vlan untagged evc 1",
    "exit",
    `interface ${Port.A}`,
    "switchport",
    "switchport mode trunk",
    "switchport trunk vlan-translation",
    "exit",
    "end",
  ]);

  testHelper.ExecCustomDutA(async (dut) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec(`interface ${Port.A}`);
    const out = await dut.safeExec(
      "switchport trunk vlan-translation mapping table vm",
    );
    await dut.safeExec("end");
    return out.includes(
      "% Can't apply VLAN mapping table, untagged raw vlan entry exist",
    );
  });

  testHelper.ExecRetMatchDutA(
    "show vlan mapping table applied-interface",
    new RegExp(Port.A),
    true,
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport trunk vlan-translation",
    "switchport mode access",
    "exit",
    "no vlan mapping table vm",
    "no ethernet evc 1",
    "vlan database",
    "no vlan 200",
    "exit",
    "end",
  ]);

  await testHelper.startTest();

  expect(testHelper.result()).toBeTruthy();
});
