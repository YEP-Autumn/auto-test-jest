import { LinkConstraint, Port, TestHelper } from "@/utils";

jest.setTimeout(1000 * 60 * 10);
let testHelper: TestHelper;

beforeAll(async () => {
  testHelper = await new TestHelper(
    LinkConstraint.two_devices_topo_links_type_1,
  ).init();
});

afterAll(async () => {
  if (testHelper) {
    await testHelper.destroy();
  }
});

/**
 *                          +--------+                   +--------+
 *                          |        |--PortA <=> PortA--|        |
 *  StreamPort.A <=> PortD--|  DUTA  |                   |  DUTB  |--PortD <=> StreamPort.B
 *                          |        |--PortC <=> PortC--|        |
 *                          +--------+                   +--------+
 */
test("配置 VPWS stacking VLAN AC 后 VC 表项为 Active 且 AC 配置正确", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "label-switching",
    "ip address 8.8.8.1/24",
    "enable-ldp",
    "exit",
    `interface ${Port.D}`,
    "switchport mode trunk",
    "mpls-l2-circuit v1 vlan 100 stacking-vlan 200",
    "exit",
    "interface loopback0",
    "ip address 192.168.10.10/32",
    "exit",
    "router rip",
    "network 0.0.0.0/0",
    "exit",
    "router ldp",
    "router-id 192.168.10.10",
    "targeted-peer 192.168.11.10",
    "exit",
    "mpls l2-circuit v1 200 192.168.11.10 tagged",
    "end",
  ]);

  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "label-switching",
    "ip address 8.8.8.2/24",
    "enable-ldp",
    "exit",
    `interface ${Port.D}`,
    "switchport mode trunk",
    "mpls-l2-circuit v1 vlan 100 stacking-vlan 200",
    "exit",
    "interface loopback0",
    "ip address 192.168.11.10/32",
    "exit",
    "router rip",
    "network 0.0.0.0/0",
    "exit",
    "router ldp",
    "router-id 192.168.11.10",
    "targeted-peer 192.168.10.10",
    "exit",
    "mpls l2-circuit v1 200 192.168.10.10 tagged",
    "end",
  ]);

  testHelper.ReadyCheckDutA("show ldp session", "OPERATIONAL", 60_000);
  testHelper.ReadyCheckDutB("show ldp session", "OPERATIONAL", 60_000);
  testHelper.ReadyCheckDutB(
    "show mpls vc-table",
    new RegExp("200.*?192.168.10.10.*?Active"),
    60_000,
  );
  testHelper.ExecRetMatchDutA(`show running-config interface ${Port.D}`, [
    "switchport mode trunk",
    "mpls-l2-circuit v1 vlan 100 stacking-vlan 200",
  ]);
  testHelper.ExecRetMatchDutB(`show running-config interface ${Port.D}`, [
    "switchport mode trunk",
    "mpls-l2-circuit v1 vlan 100 stacking-vlan 200",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "disable-ldp",
    "switchport",
    "exit",
    `interface ${Port.D}`,
    "no mpls-l2-circuit v1 vlan 100 stacking-vlan 200",
    "switchport mode access",
    "exit",
    "no interface loopback 0",
    "no router rip",
    "no router ldp",
    "no mpls l2-circuit v1",
    "end",
  ]);

  testHelper.CleanConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "disable-ldp",
    "switchport",
    "exit",
    `interface ${Port.D}`,
    "no mpls-l2-circuit v1 vlan 100 stacking-vlan 200",
    "switchport mode access",
    "exit",
    "no interface loopback 0",
    "no router rip",
    "no router ldp",
    "no mpls l2-circuit v1",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
