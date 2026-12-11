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

test("VLAN ID 边界 4094 可创建，0 与 4095 被拒绝", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 4094",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show vlan brief", [
    new RegExp("4094\\s+VLAN4094\\s+ACTIVE"),
  ]);

  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("vlan database");
    const zero = await dut.safeExec("vlan 0");
    const max = await dut.safeExec("vlan 4095");
    await dut.safeExec("exit");
    await dut.safeExec("end");
    return /Invalid VLAN ID/.test(zero) && /Invalid VLAN ID/.test(max);
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    "vlan database",
    "no vlan 4094",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
