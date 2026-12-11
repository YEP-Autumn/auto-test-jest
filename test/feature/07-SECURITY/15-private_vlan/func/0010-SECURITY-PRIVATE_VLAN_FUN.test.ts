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

test("私有 VLAN community 主机端口与辅助 VLAN 关联", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 100",
    "vlan 200",
    "exit",
    `interface ${Port.A}`,
    "switchport mode private-vlan host",
    "switchport private-vlan 100 community-vlan 200",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(`show running-config interface ${Port.A}`, [
    "switchport mode private-vlan host",
    "switchport private-vlan 100 community-vlan 200",
  ]);
  testHelper.ExecRetMatchDutA(`show private-vlan interface ${Port.A}`, [
    "Private vlan mode: community",
    "Primary vlan id  : 100",
    "Secondary vlan id: 200",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport private-vlan",
    "switchport mode access",
    "exit",
    "vlan database",
    "no vlan 100",
    "no vlan 200",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
