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

test("IPv6 组播路由上限边界 100，非法 0/999999 被拒绝", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipv6 multicast route-limit 100",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ipv6 mroute route-limit", [
    "IPv6 Max Multicast Route Limit Number: 100",
    "IPv6 Multicast Route Limit Warning Threshold: 100",
    "IPv6 Multicast Hardware Route Limit: 256",
  ]);

  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    const zero = await dut.safeExec("ipv6 multicast route-limit 0");
    const huge = await dut.safeExec("ipv6 multicast route-limit 999999");
    await dut.safeExec("end");
    return /Invalid input/.test(zero) && /Invalid input/.test(huge);
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ipv6 multicast route-limit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
