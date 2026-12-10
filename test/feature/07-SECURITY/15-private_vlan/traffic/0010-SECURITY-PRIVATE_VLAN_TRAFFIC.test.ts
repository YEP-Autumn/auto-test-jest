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
  await testHelper.destroy();
});

/**
 *
 *                          +--------+
 *  StreamPort.A <=> PortA--|  DUTA  |--PortB <=> StreamPort.B
 *                          +--------+
 */
test("私有 VLAN 隔离端口之间不能互相转发流量", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 10",
    "exit",
    `interface ${Port.A}`,
    "switchport mode private-vlan host",
    "switchport private-vlan 10 isolate",
    "exit",
    `interface ${Port.B}`,
    "switchport mode private-vlan host",
    "switchport private-vlan 10 isolate",
    "end",
  ]);

  const packet = new PacketBuilder()
    .setEthernet({ dst: "00:00:00:00:00:01", src: "00:00:00:00:00:02", type: 0x0800 })
    .setIPv4({ src: "1.1.1.1", dst: "2.2.2.2" });

  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 10 } },
  });
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet,
    expected_count: 0,
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport private-vlan",
    "switchport mode access",
    "exit",
    `interface ${Port.B}`,
    "no switchport private-vlan",
    "switchport mode access",
    "exit",
    "vlan database",
    "no vlan 10",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
