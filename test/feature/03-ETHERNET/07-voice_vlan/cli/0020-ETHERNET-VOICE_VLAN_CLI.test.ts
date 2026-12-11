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

test("配置 Voice VLAN 安全模式与 OUI 后状态查询显示安全模式和厂商 OUI", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 100",
    "exit",
    "voice vlan 100",
    "voice vlan security enable",
    "voice vlan mac-address 0011.2233.0000 FFFF.FF00.0000 description test_phone",
    `interface ${Port.A}`,
    "voice vlan enable",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show voice vlan state", [
    "Voice VLAN ID: 100",
    "Voice VLAN security mode: Security",
    "0011.2200.0000",
    "test_phone",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no voice vlan enable",
    "exit",
    "no voice vlan mac-address 0011.2200.0000",
    "no voice vlan",
    "vlan database",
    "no vlan 100",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
