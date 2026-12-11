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

test("DHCPv6 Relay 支持 remote-id option 配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "service dhcpv6 enable",
    "dhcpv6 relay",
    "dhcpv6 relay remote-id option",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include dhcpv6 relay", [
    "dhcpv6 relay",
    "dhcpv6 relay remote-id option",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no dhcpv6 relay remote-id option",
    "no dhcpv6 relay",
    "service dhcpv6 disable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
