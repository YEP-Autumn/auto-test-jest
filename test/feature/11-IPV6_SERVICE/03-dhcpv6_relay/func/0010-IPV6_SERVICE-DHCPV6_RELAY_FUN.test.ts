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

test("DHCPv6 Relay 支持服务器组与接口绑定", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "dhcpv6 relay",
    "dhcpv6-server 1 2001:db8::100",
    `interface ${Port.A}`,
    "no switchport",
    "ipv6 address 2001:db8:4::1/64",
    "dhcpv6-server 1",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include dhcpv6", [
    "dhcpv6 relay",
    "dhcpv6-server 1 2001:db8::100",
    "dhcpv6-server 1",
  ]);
  testHelper.ExecRetMatchDutA("show dhcpv6 relay interfaces", [
    "List of DHCPv6 relay enabled interface(s):",
    `${Port.A}`,
    "1",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no dhcpv6-server",
    "no ipv6 address 2001:db8:4::1/64",
    "switchport",
    "exit",
    "no dhcpv6-server 1",
    "no dhcpv6 relay",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
