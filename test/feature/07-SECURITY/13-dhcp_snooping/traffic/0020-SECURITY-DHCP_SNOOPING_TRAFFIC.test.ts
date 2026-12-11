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

/** 构造 DHCP OFFER（BOOTREPLY + option 53=2）报文负载 */
function dhcpOfferPayload(): Buffer {
  const b = Buffer.alloc(300, 0);
  b[0] = 2; // BOOTREPLY
  b[1] = 1; // Ethernet
  b[2] = 6; // hlen
  b.writeUInt32BE(0x12345678, 4); // xid
  b.writeUInt16BE(0x8000, 10); // broadcast flag
  b[16] = 10;
  b[17] = 0;
  b[18] = 0;
  b[19] = 10; // yiaddr
  b[20] = 10;
  b[21] = 0;
  b[22] = 0;
  b[23] = 1; // siaddr
  b[28] = 0x00;
  b[29] = 0x11;
  b[30] = 0x22;
  b[31] = 0x33;
  b[32] = 0x44;
  b[33] = 0x55; // chaddr
  b[236] = 0x63;
  b[237] = 0x82;
  b[238] = 0x53;
  b[239] = 0x63;
  b[240] = 53;
  b[241] = 1;
  b[242] = 2; // DHCP OFFER
  b[243] = 255;
  return b;
}

/**
 *
 *                          +--------+
 *  StreamPort.A <=> PortA--|  DUTA  |--PortB <=> StreamPort.B
 *                          +--------+
 */
test("DHCP Snooping 在非信任端口丢弃 DHCP OFFER", async () => {
  const offer = new PacketBuilder()
    .setEthernet({
      dst: "ff:ff:ff:ff:ff:ff",
      src: "0011.2233.4455",
      type: 0x0800,
    })
    .setIPv4({ src: "10.0.0.1", dst: "255.255.255.255", proto: 17 })
    .setUDP({ sport: 67, dport: 68 })
    .setRaw({ payload: dhcpOfferPayload() });

  // 正向 baseline：DHCP Snooping 生效前，同 VLAN 内 OFFER 应可转发
  testHelper.ExecConfigDutA([
    "configure terminal",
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
    "service dhcp enable",
    "end",
  ]);

  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet: offer,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 10 } },
  });
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: offer,
    // 正向 baseline 必须收到全部 10 个报文，避免“未抓到包”被误判为 Snooping 丢弃。
    expected_count: 10,
  });

  testHelper.ExecConfigDutA([
    "configure terminal",
    "dhcp snooping verify mac-address",
    "dhcp snooping",
    "dhcp snooping vlan 2",
    "end",
  ]);

  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet: offer,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 10 } },
  });
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: offer,
    expected_count: 0,
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no dhcp snooping vlan 2",
    "no dhcp snooping",
    "no dhcp snooping verify mac-address",
    "service dhcp disable",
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
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
