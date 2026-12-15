import {
  DutHandle,
  LinkConstraint,
  PacketBuilder,
  Port,
  StreamPort,
  TestHelper,
  TransmitMode,
} from "@/utils";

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
test("ERPS 主链路故障后保护端口放开并继续转发流量", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "no ip igmp snooping",
    "vlan database",
    "vlan 100",
    "exit",
    "spanning-tree mode mstp",
    "spanning-tree mst configuration",
    "instance 1 vlan 100",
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
    `interface ${Port.D}`,
    "switchport mode access",
    "switchport access vlan 100",
    "exit",
    "erps 1 ring1",
    "erps 1 primary control vlan 100",
    "erps 1 ring 1 level primary",
    "erps 1 ring 1 mode master",
    `erps 1 ring 1 primary interface ${Port.A}`,
    `erps 1 ring 1 secondary interface ${Port.B}`,
    "erps 1 mstp instance 1",
    "erps 1 enable",
    "erps 1 ring 1 enable",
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
    "spanning-tree mode mstp",
    "spanning-tree mst configuration",
    "instance 1 vlan 100",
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
    "shutdown",
    "exit",
    `interface ${Port.D}`,
    "switchport mode access",
    "switchport access vlan 100",
    "exit",
    "erps 1 ring1",
    "erps 1 primary control vlan 100",
    "erps 1 ring 1 level primary",
    "erps 1 ring 1 mode transit",
    `erps 1 ring 1 primary interface ${Port.A}`,
    `erps 1 ring 1 secondary interface ${Port.B}`,
    "erps 1 mstp instance 1",
    "erps 1 enable",
    "erps 1 ring 1 enable",
    "end",
  ]);

  testHelper.sleep(5000);

  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "shutdown",
    "end",
  ]);

  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.B}`,
    "no shutdown",
    "end",
  ]);
  testHelper.sleep(10000);

  testHelper.ExecRetMatchDutA(
    "show erps 1",
    `secondary interface name: ${Port.B}`,
  );

  const packet = new PacketBuilder()
    .setEthernet({
      dst: "0011.2233.4466",
      src: "0011.2233.4455",
      type: 0x0800,
    })
    .setIPv4({ src: "10.10.0.1", dst: "10.10.0.2" });

  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 10 } },
  });
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet,
    expected_count: 10,
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no erps 1",
    "spanning-tree mst configuration",
    "no instance 1",
    "exit",
    "spanning-tree mode rstp",
    `interface ${Port.A}`,
    "no shutdown",
    "spanning-tree port enable",
    "switchport mode access",
    "exit",
    `interface ${Port.B}`,
    "spanning-tree port enable",
    "switchport mode access",
    "exit",
    `interface ${Port.D}`,
    "no switchport access vlan",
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
    "spanning-tree mst configuration",
    "no instance 1",
    "exit",
    "spanning-tree mode rstp",
    `interface ${Port.A}`,
    "spanning-tree port enable",
    "switchport mode access",
    "exit",
    `interface ${Port.B}`,
    "no shutdown",
    "spanning-tree port enable",
    "switchport mode access",
    "exit",
    `interface ${Port.D}`,
    "no switchport access vlan",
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
