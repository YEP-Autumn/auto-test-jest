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

test("Voice VLAN 在端口使能后显示端口关联状态", async () => {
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
  testHelper.ExecRetMatchDutA("show voice vlan state", [
    "Voice VLAN ID: 100",
    "Voice VLAN cos value:",
  ]);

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
