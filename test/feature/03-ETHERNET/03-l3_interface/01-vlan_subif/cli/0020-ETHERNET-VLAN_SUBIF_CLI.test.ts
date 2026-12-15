import { LinkConstraint, Port, TestHelper } from "@/utils";

jest.setTimeout(1000 * 60 * 10);

let testHelper: TestHelper;

beforeAll(async () => {
  testHelper = await new TestHelper(
    LinkConstraint.one_device_topo_links_type_1,
  ).init();
});

afterAll(async () => {
  if (testHelper) {
    await testHelper.destroy();
  }
});

/**
 *
 *                          +--------+
 *  StreamPort.A <=> PortA--|  DUTA  |--PortB <=> StreamPort.B
 *                          +--------+
 *
 */
test("支持在VLAN子接口上配置DHCPv6 Relay", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipv6 enable",
    "dhcpv6 relay",
    "dhcpv6-server 1 2001::2",
    `interface ${Port.A}`,
    "no switchport",
    "exit",
    `interface ${Port.A}.1`,
    "dot1q termination vid 100",
    "ipv6 address 2001::1/64",
    "dhcpv6-server 1",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(`show running-config interface ${Port.A}.1`, [
    "dot1q termination vid 100",
    "ipv6 address 2001::1/64",
    "dhcpv6-server 1",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include dhcpv6", [
    "dhcpv6-server 1 2001::2",
    "dhcpv6 relay",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `no interface ${Port.A}.1`,
    `interface ${Port.A}`,
    "switchport",
    "exit",
    "no dhcpv6-server 1",
    "no dhcpv6 relay",
    "no ipv6 enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
