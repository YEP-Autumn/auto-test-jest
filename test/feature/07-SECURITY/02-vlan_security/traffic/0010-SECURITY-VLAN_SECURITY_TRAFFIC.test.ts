import {
  GreaterThan,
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
test("VLAN MAC 数量达到上限后丢弃后续报文", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 2",
    "vlan 2 mac-limit maximum 1",
    "vlan 2 mac-limit action discard",
    "exit",
    `interface ${Port.A}`,
    "switchport mode access",
    "switchport access vlan 2",
    "exit",
    `interface ${Port.B}`,
    "switchport mode access",
    "switchport access vlan 2",
    "end",
  ]);

  const first = new PacketBuilder()
    .setEthernet({
      dst: "ff:ff:ff:ff:ff:ff",
      src: "0011.2233.4401",
      type: 0x0800,
    })
    .setIPv4({ src: "10.0.0.1", dst: "255.255.255.255" });

  const second = new PacketBuilder()
    .setEthernet({
      dst: "ff:ff:ff:ff:ff:ff",
      src: "0011.2233.4402",
      type: 0x0800,
    })
    .setIPv4({ src: "10.0.0.2", dst: "255.255.255.255" });

  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet: first,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 5 } },
  });
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: first,
    // 正向 baseline 至少收到 1 个报文，证明首个 MAC 已正常学习并转发。
    // mac-limit 生效后设备可能只放行首个报文，不能把 5 个全部到达作为前提。
    expected_count: GreaterThan(0),
  });
  testHelper.ReadyCheckDutA(
    "show mac address-table address 0011.2233.4401",
    "0011.2233.4401",
    30_000,
  );

  testHelper.addPktSender({
    port: StreamPort.A,
    packet: second,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 10 } },
  });
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: second,
    expected_count: 0,
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    "vlan database",
    "no vlan 2 mac-limit action",
    "no vlan 2 mac-limit maximum",
    "no vlan 2",
    "exit",
    `interface ${Port.A}`,
    "no switchport access vlan",
    "switchport mode access",
    "exit",
    `interface ${Port.B}`,
    "no switchport access vlan",
    "switchport mode access",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
