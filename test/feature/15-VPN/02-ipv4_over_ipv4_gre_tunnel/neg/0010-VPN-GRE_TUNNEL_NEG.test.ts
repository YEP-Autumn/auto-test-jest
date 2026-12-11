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

test("非法 GRE 目的地址与非法 GRE key 0 被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec(`interface ${Port.A}`);
    await dut.safeExec("no switchport");
    await dut.safeExec("ip address 192.168.10.1/24");
    await dut.safeExec("exit");
    await dut.safeExec("interface tunnel7");
    await dut.safeExec("tunnel mode gre");
    const dest = await dut.safeExec("tunnel destination 300.1.1.1");
    const key = await dut.safeExec("tunnel gre key 0");
    await dut.safeExec("exit");
    await dut.safeExec("no interface tunnel7");
    await dut.safeExec(`interface ${Port.A}`);
    await dut.safeExec("no ip address");
    await dut.safeExec("switchport");
    await dut.safeExec("end");
    return /Invalid input/.test(dest) && /Invalid input/.test(key);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
