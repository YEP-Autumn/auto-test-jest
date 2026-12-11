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

test("VLAN 名称配置后 show vlan brief 显示新名称", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 101",
    "vlan 101 name sales_vlan",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show vlan brief", [
    new RegExp("101\\s+sales_vlan\\s+ACTIVE"),
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include vlan 101",
    "vlan 101 name sales_vlan",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "vlan database",
    "no vlan 101",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
