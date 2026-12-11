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

test("VLAN 安全支持 MAC 超限 warn 动作", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 2",
    "vlan 2 mac-limit maximum 100",
    "vlan 2 mac-limit action warn",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include mac-limit", [
    "vlan 2 mac-limit maximum 100",
    "vlan 2 mac-limit action warn",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "vlan database",
    "no vlan 2 mac-limit action",
    "no vlan 2 mac-limit maximum",
    "no vlan 2",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
