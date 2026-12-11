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

test("非法 IPv6 前缀长度与非法下一跳被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    const prefix = await dut.safeExec(
      "ipv6 route 2001:db8:1::/129 2001:db8::2",
    );
    const hop = await dut.safeExec("ipv6 route 2001:db8:1::/64 3000::zz");
    await dut.safeExec("end");
    return /Invalid input/.test(prefix) && /Invalid input/.test(hop);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
