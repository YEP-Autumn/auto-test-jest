import { Port, TestHelper } from "@/utils";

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

test("DHCPv6 Snooping 信任端口在 trusted-sources 中显示", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "dhcpv6 snooping",
    `interface ${Port.A}`,
    "dhcpv6 snooping trust",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show dhcpv6 snooping trusted-sources", [
    "List of DHCPv6 snooping trusted interface(s):",
    `${Port.A}`,
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no dhcpv6 snooping trust",
    "exit",
    "no dhcpv6 snooping",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
