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

test("组播路由表项上限支持边界 2048，非法 0/65535/100000 被拒绝", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip multicast route-limit 2048",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ip mroute route-limit", [
    "Max Multicast Route Limit Number: 2048",
  ]);

  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    const zero = await dut.safeExec("ip multicast route-limit 0");
    const high = await dut.safeExec("ip multicast route-limit 65535");
    const huge = await dut.safeExec("ip multicast route-limit 100000");
    await dut.safeExec("end");
    return (
      /Invalid input/.test(zero) &&
      /Invalid input/.test(high) &&
      /Invalid input/.test(huge)
    );
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ip multicast route-limit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
