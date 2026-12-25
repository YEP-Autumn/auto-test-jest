import {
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
    LinkConstraint.three_devices_topo_links_type_3,
  ).init();
});

afterAll(async () => {
  if (testHelper) {
    await testHelper.destroy();
  }
});

test("MLAG 成员链路将流量从 A 侧转发到下游 C", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 10",
    "vlan 100",
    "exit",
    `interface ${Port.A}`,
    "switchport mode trunk",
    "switchport trunk allowed vlan all",
    "spanning-tree port disable",
    "no shutdown",
    "exit",
    "interface vlan100",
    "ip address 10.0.0.1/24",
    "exit",
    `interface ${Port.B}`,
    "no shutdown",
    "channel-group 1 mode active",
    "exit",
    "interface agg1",
    "switchport mode trunk",
    "switchport trunk allowed vlan add 10",
    "mlag 1",
    "exit",
    `interface ${Port.C}`,
    "shutdown",
    "exit",
    `interface ${Port.D}`,
    "switchport mode access",
    "switchport access vlan 10",
    "exit",
    "mlag configuration",
    "peer-address 10.0.0.2",
    `peer-link ${Port.A}`,
    "end",
  ]);

  testHelper.ExecConfigDutB([
    "configure terminal",
    "vlan database",
    "vlan 10",
    "vlan 100",
    "exit",
    `interface ${Port.A}`,
    "switchport mode trunk",
    "switchport trunk allowed vlan all",
    "spanning-tree port disable",
    "no shutdown",
    "exit",
    "interface vlan100",
    "ip address 10.0.0.2/24",
    "exit",
    `interface ${Port.B}`,
    "no shutdown",
    "channel-group 1 mode active",
    "exit",
    "interface agg1",
    "switchport mode trunk",
    "switchport trunk allowed vlan add 10",
    "mlag 1",
    "exit",
    `interface ${Port.C}`,
    "shutdown",
    "exit",
    `interface ${Port.D}`,
    "switchport mode access",
    "switchport access vlan 10",
    "exit",
    "mlag configuration",
    "peer-address 10.0.0.1",
    `peer-link ${Port.A}`,
    "end",
  ]);

  testHelper.ExecConfigDutC([
    "configure terminal",
    "vlan database",
    "vlan 10",
    "exit",
    `interface ${Port.A}`,
    "no shutdown",
    "channel-group 1 mode active",
    "exit",
    `interface ${Port.B}`,
    "no shutdown",
    "channel-group 1 mode active",
    "exit",
    "interface agg1",
    "switchport mode trunk",
    "switchport trunk allowed vlan add 10",
    "exit",
    `interface ${Port.C}`,
    "shutdown",
    "exit",
    `interface ${Port.D}`,
    "switchport mode access",
    "switchport access vlan 10",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    "show mlag peer",
    "MLAG state = Established",
    1000 * 60,
  );
  testHelper.ReadyCheckDutB(
    "show mlag peer",
    "MLAG state = Established",
    1000 * 60,
  );
  const packet = new PacketBuilder()
    .setEthernet({
      dst: "0011.2233.4466",
      src: "0011.2233.4455",
      type: 0x0800,
    })
    .setIPv4({ src: "10.1.0.1", dst: "10.2.0.1" });

  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 20 } },
  });
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet,
    expected_count: 20,
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no mlag configuration",
    `interface agg1`,
    "no mlag",
    "exit",
    `interface ${Port.B}`,
    "no channel-group",
    "exit",
    `interface ${Port.C}`,
    "no shutdown",
    "exit",
    "interface vlan100",
    "exit",
    "no interface vlan100",
    `interface ${Port.A}`,
    "switchport mode access",
    "exit",
    "vlan database",
    "no vlan 10",
    "no vlan 100",
    "exit",
    "end",
  ]);

  testHelper.CleanConfigDutB([
    "configure terminal",
    "no mlag configuration",
    "interface agg1",
    "no mlag",
    "exit",
    `interface ${Port.B}`,
    "no channel-group",
    "no shutdown",
    "exit",
    `interface ${Port.C}`,
    "no shutdown",
    "exit",
    "no interface vlan100",
    `interface ${Port.A}`,
    "switchport mode access",
    "exit",
    "vlan database",
    "no vlan 10",
    "no vlan 100",
    "exit",
    "end",
  ]);

  testHelper.CleanConfigDutC([
    "configure terminal",
    `interface ${Port.B}`,
    "no channel-group",
    "exit",
    `interface ${Port.A}`,
    "no channel-group",
    "no shutdown",
    "exit",
    `interface ${Port.C}`,
    "no shutdown",
    "exit",
    "vlan database",
    "no vlan 10",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
