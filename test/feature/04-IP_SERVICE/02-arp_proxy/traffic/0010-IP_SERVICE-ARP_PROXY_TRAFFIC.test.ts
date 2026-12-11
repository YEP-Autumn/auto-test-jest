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
test("Proxy ARP 为远端网段地址返回代理 ARP 应答", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.0.1.1/24",
    "proxy-arp enable",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "ip address 10.0.2.1/24",
    "exit",
    "ip route 10.0.3.0/24 10.0.2.2",
    "arp 10.0.2.2 2.2.2",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    `show interface ${Port.A}`,
    "Interface current state: UP",
    1000 * 10,
  );
  testHelper.ReadyCheckDutA("show ip arp", "10.0.2.2", 30_000);

  const request = new PacketBuilder()
    .setEthernet({
      dst: "ff:ff:ff:ff:ff:ff",
      src: "0011.2233.4455",
      type: 0x0806,
    })
    .setARP({
      op: 1,
      hwsrc: "0011.2233.4455",
      psrc: "10.0.1.10",
      hwdst: "0000.0000.0000",
      pdst: "10.0.3.1",
    });

  const reply = new PacketBuilder().setARP({
    op: 2,
    pdst: "10.0.1.10",
  });

  testHelper.startCapture(StreamPort.A);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet: request,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 3 } },
  });
  testHelper.addPktChecker({
    port: StreamPort.A,
    packet: reply,
    expected_count: GreaterThan(0),
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ip route 10.0.3.0/24 10.0.2.2",
    "no arp 10.0.2.2",
    `interface ${Port.A}`,
    "no proxy-arp enable",
    "no ip address",
    "switchport",
    "exit",
    `interface ${Port.B}`,
    "no ip address",
    "switchport",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
