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

test("私有 VLAN 汇总表显示主/辅助 VLAN 与 community 端口", async () => {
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

  testHelper.ExecRetMatchDutA("show private-vlan vlan 100", [
    "100       200       community      " + Port.A,
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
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
