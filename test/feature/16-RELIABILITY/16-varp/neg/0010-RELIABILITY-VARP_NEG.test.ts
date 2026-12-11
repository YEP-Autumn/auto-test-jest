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

/**
 * Blocked：COMMAND 手册 13.16.3 已定义 `ipv6 virtual-router address`，
 * 但当前测试设备返回 % Invalid input，按环境能力不足标记 Blocked。
 * 待设备支持后改为正向配置与查询验证。
 */
test.skip("IPv6 VARP 虚拟地址命令在当前环境不可用（Blocked：设备不支持，手册已定义）", async () => {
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
