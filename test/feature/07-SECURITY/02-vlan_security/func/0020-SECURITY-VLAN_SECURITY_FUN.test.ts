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

test("VLAN 安全支持 forward 动作", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 3",
    "vlan 3 mac-limit maximum 50",
    "vlan 3 mac-limit action forward",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show vlan-security vlan 3", [
    "3     Enable       50             0              Forward",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "vlan database",
    "no vlan 3 mac-limit action",
    "no vlan 3 mac-limit maximum",
    "no vlan 3",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
