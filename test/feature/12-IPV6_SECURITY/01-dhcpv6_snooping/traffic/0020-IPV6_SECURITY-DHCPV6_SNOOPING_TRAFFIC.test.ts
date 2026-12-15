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

/** 构造 DHCPv6 ADVERTISE 报文负载 */
function dhcpv6AdvertisePayload(): Buffer {
  const p = Buffer.alloc(24, 0);
  p[0] = 2; // ADVERTISE
  p[1] = 0x12;
  p[2] = 0x34;
  p[3] = 0x56; // transaction id
  // option 1: client identifier, len 6
  p[4] = 0x00;
  p[5] = 0x01;
  p[6] = 0x00;
  p[7] = 0x06;
  p[8] = 0x00;
  p[9] = 0x03;
  p[10] = 0x00;
  p[11] = 0x01;
  p[12] = 0x00;
  p[13] = 0x11;
  // option 2: server identifier, len 6
  p[14] = 0x00;
  p[15] = 0x02;
  p[16] = 0x00;
  p[17] = 0x06;
  p[18] = 0x00;
  p[19] = 0x03;
  p[20] = 0x00;
  p[21] = 0x01;
  p[22] = 0x00;
  p[23] = 0x22;
  return p;
}

/**
 *
 *                          +--------+
 *  StreamPort.A <=> PortA--|  DUTA  |--PortB <=> StreamPort.B
 *                          +--------+
 */
test("DHCPv6 Snooping 在非信任端口丢弃 DHCPv6 ADVERTISE", async () => {
  const advertise = new PacketBuilder()
    .setEthernet({
      dst: "33:33:00:01:00:02",
      src: "0011.2233.4455",
      type: 0x86dd,
    })
    .setIPv6({ src: "2001:db8::1", dst: "ff02::1:2", nh: 17 })
    .setUDP({ sport: 547, dport: 546 })
    .setRaw({ payload: dhcpv6AdvertisePayload() });

  // 正向 baseline：DHCPv6 Snooping 生效前，同 VLAN 内 ADVERTISE 应可转发
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipv6 enable",
    "no ipv6 multicast-routing",
    "vlan database",
    "vlan 2",
    "exit",
    `interface ${Port.A}`,
    "switchport mode access",
    "switchport access vlan 2",
    "exit",
    `interface ${Port.B}`,
    "switchport mode access",
    "switchport access vlan 2",
    "exit",
    "service dhcpv6 enable",
    "end",
  ]);

  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet: advertise,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 10 } },
  });
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: advertise,
    expected_count: GreaterThan(0),
  });

  testHelper.ExecConfigDutA([
    "configure terminal",
    "dhcpv6 snooping",
    "dhcpv6 snooping vlan 2",
    "end",
  ]);

  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet: advertise,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 10 } },
  });
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: advertise,
    expected_count: 0,
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no dhcpv6 snooping vlan 2",
    "no dhcpv6 snooping",
    "service dhcpv6 disable",
    `interface ${Port.A}`,
    "no switchport access vlan",
    "switchport mode access",
    "exit",
    `interface ${Port.B}`,
    "no switchport access vlan",
    "switchport mode access",
    "exit",
    "vlan database",
    "no vlan 2",
    "exit",
    "ipv6 multicast-routing",
    "no ipv6 enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
