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

test("配置 Voice VLAN 并在接口使能后状态查询显示 VLAN ID", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 100",
    "exit",
    "voice vlan 100",
    `interface ${Port.A}`,
    "voice vlan enable",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include voice", [
    "voice vlan 100",
    "voice vlan enable",
  ]);

  testHelper.ExecRetMatchDutA("show voice vlan state", "Voice VLAN ID: 100");

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no voice vlan enable",
    "exit",
    "no voice vlan",
    "vlan database",
    "no vlan 100",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
