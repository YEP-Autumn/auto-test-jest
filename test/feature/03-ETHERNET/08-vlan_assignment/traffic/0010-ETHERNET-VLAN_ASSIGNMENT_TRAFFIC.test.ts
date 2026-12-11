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

/**
 *
 *                          +--------+
 *  StreamPort.A <=> PortA--|  DUTA  |--PortB <=> StreamPort.B
 *                          +--------+
 */
test("IP 分类规则将匹配流量划分到指定 VLAN 并转发", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 6",
    "vlan 100",
    "exit",
    "vlan classifier rule 1 ip 10.1.1.1 vlan 100",
    "vlan classifier group 1 add rule 1",
    `interface ${Port.A}`,
    "switchport mode access",
    "switchport access vlan 6",
    "switchport access allowed vlan add 100",
    "vlan classifier activate 1 based ip",
    "vlan classifier default-action drop",
    "exit",
    `interface ${Port.B}`,
    "switchport mode trunk",
    "switchport trunk allowed vlan add 100",
    "end",
  ]);

  const packet = new PacketBuilder()
    .setEthernet({
      dst: "0011.2233.4466",
      src: "0011.2233.4455",
      type: 0x0800,
    })
    .setIPv4({ src: "10.1.1.1", dst: "2.2.2.2" });

  const tagged = new PacketBuilder()
    .setEthernet({
      dst: "0011.2233.4466",
      src: "0011.2233.4455",
      type: 0x8100,
    })
    .setVLAN({ vlan: 100 })
    .setIPv4({ src: "10.1.1.1", dst: "2.2.2.2" });

  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 10 } },
  });
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: tagged,
    expected_count: 10,
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no vlan classifier default-action drop",
    "no vlan classifier activate",
    "switchport access allowed vlan remove 100",
    "switchport mode access",
    "no switchport access vlan",
    "exit",
    `interface ${Port.B}`,
    "switchport trunk allowed vlan remove 100",
    "switchport mode access",
    "no switchport access vlan",
    "exit",
    "no vlan classifier group 1",
    "no vlan classifier rule 1",
    "vlan database",
    "no vlan 6",
    "no vlan 100",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
