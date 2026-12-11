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

test("IPv6 ACL 非法前缀与非法规则被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("ipv6 access-list v6bad");
    const prefix = await dut.safeExec("deny any 2001:db8::/129 any");
    const proto = await dut.safeExec("permit foo any any");
    await dut.safeExec("exit");
    await dut.safeExec("no ipv6 access-list v6bad");
    await dut.safeExec("end");
    return /Invalid input/.test(prefix) && /Invalid input/.test(proto);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
