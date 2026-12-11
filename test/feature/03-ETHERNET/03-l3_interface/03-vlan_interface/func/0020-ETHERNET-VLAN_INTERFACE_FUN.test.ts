import { LinkConstraint, Port, TestHelper } from "@/utils";

jest.setTimeout(1000 * 60 * 10);

let testHelper: TestHelper;

beforeAll(async () => {
  testHelper = await new TestHelper(
    LinkConstraint.two_devices_topo_links_type_2,
  ).init();
});

afterAll(async () => {
  if (testHelper) {
    await testHelper.destroy();
  }
});

/**
 *
 *   +--------+                   +--------+
 *   |        |--PortA <=> PortA--|        |
 *   |  DUTA  |                   |  DUTB  |
 *   |        |--PortB <=> PortB--|        |
 *   +--------+                   +--------+
 */
test("VLAN 三层接口支持 VRRP 主备选举", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 300",
    "exit",
    `interface ${Port.A}`,
    "switchport mode access",
    "switchport access vlan 300",
    "exit",
    "interface vlan300",
    "ip address 1.1.1.1/24",
    "exit",
    "router vrrp 1",
    "interface vlan300",
    "priority 200",
    "virtual-ip 1.1.1.100",
    "advertisement-interval 5",
    "enable",
    "end",
  ]);

  testHelper.ExecConfigDutB([
    "configure terminal",
    "vlan database",
    "vlan 300",
    "exit",
    `interface ${Port.A}`,
    "switchport mode access",
    "switchport access vlan 300",
    "exit",
    "interface vlan300",
    "ip address 1.1.1.2/24",
    "exit",
    "router vrrp 1",
    "interface vlan300",
    "priority 120",
    "virtual-ip 1.1.1.100",
    "advertisement-interval 5",
    "enable",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    "show vrrp",
    "State               : Master",
    1000 * 20,
  );
  testHelper.ReadyCheckDutB(
    "show vrrp",
    "State               : Backup",
    1000 * 10,
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "router vrrp 1",
    "disable",
    "exit",
    "no router vrrp 1",
    "no interface vlan300",
    `interface ${Port.A}`,
    "no switchport access vlan",
    "switchport mode access",
    "exit",
    "vlan database",
    "no vlan 300",
    "exit",
    "end",
  ]);

  testHelper.CleanConfigDutB([
    "configure terminal",
    "router vrrp 1",
    "disable",
    "exit",
    "no router vrrp 1",
    "no interface vlan300",
    `interface ${Port.A}`,
    "no switchport access vlan",
    "switchport mode access",
    "exit",
    "vlan database",
    "no vlan 300",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
