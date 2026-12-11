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

test("Voice OUI 支持多条添加与按 MAC 删除", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 100",
    "exit",
    "voice vlan 100",
    "voice vlan mac-address 0011.2200.0000 FFFF.FF00.0000 description phoneA",
    "voice vlan mac-address 0033.4400.0000 FFFF.FF00.0000 description phoneB",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show voice vlan state", [
    "0011.2200.0000",
    "phoneA",
    "0033.4400.0000",
    "phoneB",
  ]);

  testHelper.ExecConfigDutA([
    "configure terminal",
    "no voice vlan mac-address 0011.2200.0000",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show voice vlan state", "phoneA", true);
  testHelper.ExecRetMatchDutA("show voice vlan state", "phoneB");

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no voice vlan mac-address 0033.4400.0000",
    "no voice vlan",
    "vlan database",
    "no vlan 100",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
