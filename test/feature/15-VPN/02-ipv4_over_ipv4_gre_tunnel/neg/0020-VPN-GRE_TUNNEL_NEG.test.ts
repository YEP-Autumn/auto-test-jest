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

test("GRE key 超出 32 位上限被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec(`interface ${Port.A}`);
    await dut.safeExec("no switchport");
    await dut.safeExec("ip address 192.168.10.1/24");
    await dut.safeExec("exit");
    await dut.safeExec("interface tunnel12");
    await dut.safeExec("tunnel mode gre");
    await dut.safeExec(`tunnel source ${Port.A}`);
    await dut.safeExec("tunnel destination 192.168.20.1");
    const output = await dut.safeExec("tunnel gre key 4294967296");
    await dut.safeExec("exit");
    await dut.safeExec("no interface tunnel12");
    await dut.safeExec(`interface ${Port.A}`);
    await dut.safeExec("no ip address");
    await dut.safeExec("switchport");
    await dut.safeExec("end");
    return /Invalid input/.test(output);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
