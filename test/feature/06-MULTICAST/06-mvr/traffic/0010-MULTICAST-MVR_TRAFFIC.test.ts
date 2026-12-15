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
    LinkConstraint.one_device_topo_links_type_1,
  ).init();
});

afterAll(async () => {
  if (testHelper) {
    await testHelper.destroy();
  }
});

test("MVR 将源 VLAN 组播流量复制到接收 VLAN 的静态组成员端口", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "no ip multicast-routing",
    "ip igmp snooping",
    "vlan database",
    "vlan 111",
    "vlan 10",
    "exit",
    "interface vlan111",
    "exit",
    "interface vlan10",
    "exit",
    `interface ${Port.A}`,
    "switchport mode access",
    "switchport access vlan 111",
    "exit",
    `interface ${Port.B}`,
    "switchport mode access",
    "switchport access vlan 10",
    "exit",
    "ip igmp snooping vlan 111",
    "ip igmp snooping vlan 10",
    `ip igmp snooping vlan 10 static-group 238.255.0.1 interface ${Port.B}`,
    "mvr",
    "mvr vlan 111",
    "mvr group 238.255.0.1 64",
    "mvr source-address 12.12.12.1",
    `interface ${Port.A}`,
    "mvr type source",
    "exit",
    `interface ${Port.B}`,
    "mvr type receiver vlan 10",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    "show mvr",
    "MVR Current Multicast Groups: 1",
    1000 * 30,
  );

  const packet = new PacketBuilder()
    .setEthernet({
      dst: "01:00:5e:7f:00:01",
      src: "0011.2233.4455",
      type: 0x0800,
    })
    .setIPv4({ src: "12.12.12.12", dst: "238.255.0.1", proto: 17 })
    .setUDP({ sport: 1000, dport: 2000 });

  const expected = new PacketBuilder()
    .setEthernet({
      dst: "01:00:5e:7f:00:01",
      type: 0x0800,
    })
    .setIPv4({ src: "12.12.12.12", dst: "238.255.0.1", proto: 17 })
    .setUDP({ sport: 1000, dport: 2000 });

  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 10 } },
  });
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: expected,
    expected_count: 10,
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no mvr type",
    "no switchport access vlan",
    "switchport mode access",
    "exit",
    `interface ${Port.B}`,
    "no mvr type",
    "no switchport access vlan",
    "switchport mode access",
    "exit",
    "no mvr group 238.255.0.1 64",
    "no mvr source-address",
    "no mvr",
    `no ip igmp snooping vlan 10 static-group 238.255.0.1 interface ${Port.B}`,
    "no ip igmp snooping vlan 10",
    "no ip igmp snooping vlan 111",
    "ip igmp snooping",
    "no interface vlan111",
    "no interface vlan10",
    "vlan database",
    "no vlan 111",
    "no vlan 10",
    "exit",
    "ip multicast-routing",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
