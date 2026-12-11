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

test("VLAN 分类组支持多条规则并在接口应用 default-action drop", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 100",
    "exit",
    "vlan classifier rule 1 ip 10.1.1.1 vlan 100",
    "vlan classifier rule 2 ip 10.2.2.2 vlan 100",
    "vlan classifier group 1 add rule 1",
    "vlan classifier group 1 add rule 2",
    `interface ${Port.A}`,
    "vlan classifier activate 1 based ip",
    "vlan classifier default-action drop",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(`show running-config interface ${Port.A}`, [
    "vlan classifier activate 1 based ip",
    "vlan classifier default-action drop",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include vlan classifier", [
    "vlan classifier rule 1 ip 10.1.1.1 vlan 100",
    "vlan classifier rule 2 ip 10.2.2.2 vlan 100",
    "vlan classifier group 1 add rule 1",
    "vlan classifier group 1 add rule 2",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no vlan classifier default-action drop",
    "no vlan classifier activate",
    "exit",
    "no vlan classifier group 1",
    "no vlan classifier rule 1",
    "no vlan classifier rule 2",
    "vlan database",
    "no vlan 100",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
