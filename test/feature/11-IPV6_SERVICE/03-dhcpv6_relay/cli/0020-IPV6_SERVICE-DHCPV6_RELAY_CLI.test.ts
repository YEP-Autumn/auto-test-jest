import { TestHelper } from "@/utils";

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

test("DHCPv6 服务器组支持多个服务器地址", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "dhcpv6 relay",
    "dhcpv6-server 2 2001:db8::101",
    "dhcpv6-server 2 2001:db8::102",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include dhcpv6", [
    "dhcpv6-server 2 2001:db8::101",
    "dhcpv6-server 2 2001:db8::102",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no dhcpv6-server 2",
    "no dhcpv6 relay",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
