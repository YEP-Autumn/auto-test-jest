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

test("含 egress-vlan 的映射表不能应用到 trunk VLAN 转换接口", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 100,111,200",
    "exit",
    "vlan mapping table vm",
    "raw-vlan 100 200 egress-vlan 111",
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
      "% Can't apply VLAN mapping table, egress vlan mapping entry exist",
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
    "vlan database",
    "no vlan 100,111,200",
    "exit",
    "end",
  ]);

  await testHelper.startTest();

  expect(testHelper.result()).toBeTruthy();
});
