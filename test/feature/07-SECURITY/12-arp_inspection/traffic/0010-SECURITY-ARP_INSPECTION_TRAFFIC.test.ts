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
test("ARP Inspection 在非信任端口丢弃未绑定 ARP 请求", async () => {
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
    "end",
  ]);

  const arp = new PacketBuilder()
    .setEthernet({
      dst: "ff:ff:ff:ff:ff:ff",
      src: "0011.2233.4455",
      type: 0x0806,
    })
    .setARP({
      op: 1,
      hwsrc: "0011.2233.4455",
      psrc: "10.0.0.2",
      hwdst: "0000.0000.0000",
      pdst: "10.0.0.1",
    });

  // 正向 baseline：ARP Inspection 生效前，同 VLAN 内 ARP 应可转发
  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet: arp,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 10 } },
  });
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: arp,
    // 正向 baseline 必须收到全部 10 个报文，避免“未抓到包”被误判为策略丢弃。
    expected_count: 10,
  });

  testHelper.ExecConfigDutA([
    "configure terminal",
    "arp access-list ACL_ARP_INSPECT",
    "permit ip host 10.0.0.99 mac any",
    "exit",
    "ip arp inspection filter ACL_ARP_INSPECT vlan 2 static",
    "ip arp inspection vlan 2",
    "end",
  ]);

  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet: arp,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 10 } },
  });
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: arp,
    expected_count: 0,
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ip arp inspection vlan 2",
    "no ip arp inspection filter ACL_ARP_INSPECT vlan 2",
    "no arp access-list ACL_ARP_INSPECT",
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
