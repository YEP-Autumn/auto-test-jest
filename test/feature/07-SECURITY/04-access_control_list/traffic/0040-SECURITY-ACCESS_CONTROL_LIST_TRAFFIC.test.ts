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
test("ACL 规则按序号匹配，deny 后继续命中 permit 的流量转发", async () => {
  const denied = new PacketBuilder()
    .setEthernet({
      dst: "ff:ff:ff:ff:ff:ff",
      src: "0011.2233.4455",
      type: 0x0800,
    })
    .setIPv4({ src: "10.1.0.1", dst: "10.2.0.1", proto: 17 })
    .setUDP({ sport: 1000, dport: 2000 });

  // 正向 baseline：ACL 生效前，UDP 2000 报文应可正常转发。
  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet: denied,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 10 } },
  });
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: denied,
    expected_count: 10,
  });

  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip access-list acl_order",
    "10 deny udp any any dst-port eq 2000",
    "20 permit any any any",
    "exit",
    `interface ${Port.A}`,
    "access-group input acl_order",
    "end",
  ]);

  const permitted = new PacketBuilder()
    .setEthernet({
      dst: "ff:ff:ff:ff:ff:ff",
      src: "0011.2233.4455",
      type: 0x0800,
    })
    .setIPv4({ src: "10.1.0.1", dst: "10.2.0.1", proto: 17 })
    .setUDP({ sport: 1000, dport: 3000 });

  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet: denied,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 10 } },
  });
  testHelper.addPktSender({
    port: StreamPort.A,
    packet: permitted,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 10 } },
  });
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: denied,
    expected_count: 0,
  });
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: permitted,
    expected_count: 10,
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no access-group input",
    "exit",
    "no ip access-list acl_order",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
