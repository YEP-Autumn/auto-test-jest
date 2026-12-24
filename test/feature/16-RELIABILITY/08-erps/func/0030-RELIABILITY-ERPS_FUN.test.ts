import { DutHandle, LinkConstraint, Port, TestHelper } from "@/utils";

jest.setTimeout(1000 * 60 * 10);

let testHelper: TestHelper;

beforeAll(async () => {
  testHelper = await new TestHelper(
    LinkConstraint.two_devices_topo_links_type_4,
  ).init();
});

afterAll(async () => {
  if (testHelper) {
    await testHelper.destroy();
  }
});

/**
 *
 *                          +--------+                   +--------+
 *                          |        |--PortA <=> PortA--|        |
 *  StreamPort.A <=> PortD--|  DUTA  |                   |  DUTB  |--PortD <=> StreamPort.B
 *                          |        |--PortB <=> PortB--|        |
 *                          +--------+                   +--------+
 *
 */
test("两台设备分别配置 ERPS master/transit 环端口并可查询", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "no ip igmp snooping",
    "vlan database",
    "vlan 100",
    "exit",
    `interface ${Port.A}`,
    "switchport mode trunk",
    "switchport trunk allowed vlan add 100",
    "spanning-tree port disable",
    "exit",
    `interface ${Port.B}`,
    "switchport mode trunk",
    "switchport trunk allowed vlan add 100",
    "spanning-tree port disable",
    "exit",
    "erps 1 ring1",
    "erps 1 primary control vlan 100",
    "erps 1 ring 1 level primary",
    "erps 1 ring 1 mode master",
    `erps 1 ring 1 primary interface ${Port.A}`,
    `erps 1 ring 1 secondary interface ${Port.B}`,
    "end",
  ]);

  testHelper.ExecCustomDutB(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("no ip igmp snooping");
    await dut.safeExec("end");
    return true;
  });

  testHelper.ExecConfigDutB([
    "configure terminal",
    "vlan database",
    "vlan 100",
    "exit",
    `interface ${Port.A}`,
    "switchport mode trunk",
    "switchport trunk allowed vlan add 100",
    "spanning-tree port disable",
    "exit",
    `interface ${Port.B}`,
    "switchport mode trunk",
    "switchport trunk allowed vlan add 100",
    "spanning-tree port disable",
    "exit",
    "erps 1 ring1",
    "erps 1 primary control vlan 100",
    "erps 1 ring 1 level primary",
    "erps 1 ring 1 mode transit",
    `erps 1 ring 1 primary interface ${Port.A}`,
    `erps 1 ring 1 secondary interface ${Port.B}`,
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show erps 1", [
    "ERPS domain ID: 1",
    "ERPS ring 1 node mode: master",
    `ERPS ring 1 primary interface name: ${Port.A}`,
    `ERPS ring 1 secondary interface name: ${Port.B}`,
  ]);
  testHelper.ExecRetMatchDutB("show erps 1", [
    "ERPS domain ID: 1",
    "ERPS ring 1 node mode: transit",
    `ERPS ring 1 primary interface name: ${Port.A}`,
    `ERPS ring 1 secondary interface name: ${Port.B}`,
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no erps 1",
    `interface ${Port.A}`,
    "spanning-tree port enable",
    "switchport mode access",
    "exit",
    `interface ${Port.B}`,
    "spanning-tree port enable",
    "switchport mode access",
    "exit",
    "vlan database",
    "no vlan 100",
    "exit",
    "ip igmp snooping",
    "end",
  ]);

  testHelper.CleanConfigDutB([
    "configure terminal",
    "no erps 1",
    `interface ${Port.A}`,
    "spanning-tree port enable",
    "switchport mode access",
    "exit",
    `interface ${Port.B}`,
    "spanning-tree port enable",
    "switchport mode access",
    "exit",
    "vlan database",
    "no vlan 100",
    "exit",
    "end",
  ]);

  testHelper.ExecCustomDutB(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("ip igmp snooping");
    await dut.safeExec("end");
    return true;
  }, true);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
