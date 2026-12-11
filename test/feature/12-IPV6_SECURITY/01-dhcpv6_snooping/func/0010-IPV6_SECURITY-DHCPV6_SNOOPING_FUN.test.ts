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

test("配置 DHCPv6 Snooping 与信任端口后查询结果正确", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 2",
    "exit",
    `interface ${Port.A}`,
    "switchport",
    "switchport access vlan 2",
    "exit",
    `interface ${Port.B}`,
    "switchport",
    "switchport access vlan 2",
    "dhcpv6 snooping trust",
    "exit",
    "service dhcpv6 enable",
    "dhcpv6 snooping",
    "dhcpv6 snooping vlan 2",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show dhcpv6 snooping config", [
    "dhcpv6 snooping service: enabled",
    "dhcpv6 snooping vlan 2",
  ]);

  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.B}`,
    "dhcpv6 snooping trust",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no dhcpv6 snooping vlan 2",
    "no dhcpv6 snooping",
    "service dhcpv6 disable",
    `interface ${Port.B}`,
    "no dhcpv6 snooping trust",
    "no switchport access vlan",
    "switchport",
    "exit",
    `interface ${Port.A}`,
    "no switchport access vlan",
    "switchport",
    "exit",
    "vlan database",
    "no vlan 2",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
