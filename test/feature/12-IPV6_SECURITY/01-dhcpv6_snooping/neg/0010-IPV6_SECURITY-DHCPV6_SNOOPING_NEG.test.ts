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

test("DHCPv6 Snooping 统计计数可查询并可清零", async () => {
  testHelper.ExecConfigDutA(["configure terminal", "dhcpv6 snooping", "end"]);

  testHelper.ExecRetMatchDutA("show dhcpv6 snooping statistics", [
    "DHCPv6 snooping statistics:",
    "DHCPv6 packets",
    "Packets forwarded",
    "Packets dropped",
  ]);

  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    const output = await dut.safeExec("clear dhcpv6 snooping statistics");
    return !/Invalid|error/i.test(output);
  }, true);

  testHelper.ExecRetMatchDutA("show dhcpv6 snooping statistics", [
    "DHCPv6 packets                            0",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no dhcpv6 snooping",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
