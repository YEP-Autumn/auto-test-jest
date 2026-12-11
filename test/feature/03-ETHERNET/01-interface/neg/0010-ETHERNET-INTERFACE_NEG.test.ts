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

test("非法速率与非法 MTU 被设备拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec(`interface ${Port.A}`);
    const speedOut = await dut.safeExec("speed 12345");
    await dut.safeExec("end");
    await dut.safeExec("configure terminal");
    await dut.safeExec(`interface ${Port.A}`);
    await dut.safeExec("no switchport");
    await dut.safeExec("ip address 10.10.40.1/24");
    const mtuOut = await dut.safeExec("mtu 99999");
    await dut.safeExec("no ip address");
    await dut.safeExec("switchport");
    await dut.safeExec("end");
    return /Invalid input/.test(speedOut) && /Invalid input/.test(mtuOut);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
