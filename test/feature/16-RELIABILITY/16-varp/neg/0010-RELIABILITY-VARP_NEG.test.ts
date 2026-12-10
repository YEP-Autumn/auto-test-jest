import { DutHandle, Port, TestHelper } from "@/utils";

jest.setTimeout(1000 * 60 * 10);

let testHelper: TestHelper;

beforeAll(async () => {
  testHelper = await new TestHelper().init();
});

afterAll(async () => {
  await testHelper.destroy();
});

test("当前版本不支持 IPv6 VARP 虚拟地址命令", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec(`interface ${Port.A}`);
    await dut.safeExec("no switchport");
    await dut.safeExec("ipv6 address 2001:db8:30::1/64");
    const output = await dut.safeExec(
      "ipv6 virtual-router address 2001:db8:30::100",
    );
    await dut.safeExec("no ipv6 address 2001:db8:30::1/64");
    await dut.safeExec("switchport");
    await dut.safeExec("end");
    return /Invalid input/.test(output);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
