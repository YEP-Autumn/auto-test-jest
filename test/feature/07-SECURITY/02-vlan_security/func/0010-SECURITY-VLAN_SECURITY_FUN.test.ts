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

test("VLAN 安全支持 discard 动作与 MAC 学习关闭", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 2",
    "vlan 2 mac-limit maximum 100",
    "vlan 2 mac-limit action discard",
    "vlan 2 mac learning disable",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show vlan-security vlan 2", [
    "Vlan  learning-en  max-mac-count  cur-mac-count  action",
    "2     Disable      100            0              Discard",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 2 mac learning enable",
    "no vlan 2 mac-limit action",
    "no vlan 2 mac-limit maximum",
    "no vlan 2",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
