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

test("DHCPv6 Snooping 绑定不存在的 VLAN 被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("service dhcpv6 enable");
    await dut.safeExec("dhcpv6 snooping");
    const output = await dut.safeExec("dhcpv6 snooping vlan 3999");
    await dut.safeExec("no dhcpv6 snooping");
    await dut.safeExec("service dhcpv6 disable");
    await dut.safeExec("end");
    return /Vlan 3999 is not created/.test(output);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
