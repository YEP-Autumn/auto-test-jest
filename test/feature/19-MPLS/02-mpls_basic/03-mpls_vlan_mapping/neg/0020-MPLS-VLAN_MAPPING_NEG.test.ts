import { DutHandle, TestHelper } from "@/utils";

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

test("raw vlan group 边界 4094 可配，4095 被拒绝", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "raw vlan group 13 flex-vlan 4000-4094",
    "raw vlan group 14 flex-vlan 1-4094",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include raw", [
    "raw vlan group 13 flex-vlan 4000-4094",
    "raw vlan group 14 flex-vlan 1-4094",
  ]);

  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    const output = await dut.safeExec("raw vlan group 13 flex-vlan 4000-4095");
    await dut.safeExec("end");
    return /Invalid input/.test(output);
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no raw vlan group 13",
    "no raw vlan group 14",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
