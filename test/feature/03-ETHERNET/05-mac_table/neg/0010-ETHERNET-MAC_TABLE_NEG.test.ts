import { DutHandle, Port, TestHelper } from "@/utils";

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

test("非法 MAC 地址格式被设备拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    const output = await dut.safeExec(
      `mac-address-table bad.mac.address forward ${Port.A} vlan 1`,
    );
    await dut.safeExec("end");
    return /Unable to translate MAC address|Invalid input/.test(output);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
