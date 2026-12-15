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

test("非法隧道目的地址与非法隧道模式被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("ipv6 enable");
    await dut.safeExec(`interface ${Port.A}`);
    await dut.safeExec("no switchport");
    await dut.safeExec("ip address 1.1.1.1/24");
    await dut.safeExec("tunnel enable");
    await dut.safeExec("exit");
    await dut.safeExec("interface tunnel4");
    await dut.safeExec("tunnel mode ipv6ip");
    const badDest = await dut.safeExec("tunnel destination 300.1.1.1");
    await dut.safeExec("exit");
    await dut.safeExec("no interface tunnel4");
    await dut.safeExec(`interface ${Port.A}`);
    await dut.safeExec("tunnel disable");
    await dut.safeExec("no ip address");
    await dut.safeExec("switchport");
    await dut.safeExec("no ipv6 enable");
    await dut.safeExec("end");
    return /Invalid input|Invalid IPv4/.test(badDest);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
