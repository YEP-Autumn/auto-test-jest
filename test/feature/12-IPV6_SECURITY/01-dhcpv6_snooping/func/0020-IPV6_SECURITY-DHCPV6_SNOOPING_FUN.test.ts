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

test("DHCPv6 Snooping 支持 VLAN 绑定与 remote-id option", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 2",
    "exit",
    "service dhcpv6 enable",
    "dhcpv6 snooping",
    "dhcpv6 snooping vlan 2",
    "dhcpv6 snooping remote-id option",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show dhcpv6 snooping config", [
    "dhcpv6 snooping service: enabled",
    "dhcpv6 snooping switch: enabled",
    "dhcpv6 snooping vlan 2",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include dhcpv6 snooping",
    "dhcpv6 snooping remote-id option",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no dhcpv6 snooping remote-id option",
    "no dhcpv6 snooping vlan 2",
    "no dhcpv6 snooping",
    "service dhcpv6 disable",
    "vlan database",
    "no vlan 2",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
