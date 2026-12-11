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

test("VLAN 组成员可添加与删除", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 310",
    "vlan 320",
    "exit",
    "vlan-group tc_vg",
    "member vlan 310",
    "member vlan 320",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config", [
    "vlan-group tc_vg",
    "member vlan 310",
    "member vlan 320",
  ]);

  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan-group tc_vg",
    "no member vlan 320",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config", "member vlan 320", true);
  testHelper.ExecRetMatchDutA("show running-config", "member vlan 310");

  testHelper.CleanConfigDutA([
    "configure terminal",
    "vlan-group tc_vg",
    "no member vlan 310",
    "exit",
    "no vlan-group tc_vg",
    "vlan database",
    "no vlan 310",
    "no vlan 320",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
