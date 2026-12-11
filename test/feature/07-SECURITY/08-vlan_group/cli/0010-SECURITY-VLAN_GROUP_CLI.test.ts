import { TestHelper } from "@/utils";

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

test("创建 VLAN-Group 并加入成员 VLAN 后可查询运行配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 10",
    "exit",
    "vlan-group vlan_group_1",
    "member vlan 10",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config", [
    "vlan-group vlan_group_1",
    "member vlan 10",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "vlan-group vlan_group_1",
    "no member vlan 10",
    "exit",
    "no vlan-group vlan_group_1",
    "vlan database",
    "no vlan 10",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
