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

test("Voice VLAN 支持在全局使能前配置 CoS 优先级", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "voice vlan set cos to 7",
    "vlan database",
    "vlan 100",
    "exit",
    "voice vlan 100",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show voice vlan state", [
    "Voice VLAN ID: 100",
    "Voice VLAN cos value: 7",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no voice vlan",
    "no voice vlan set cos",
    "vlan database",
    "no vlan 100",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
