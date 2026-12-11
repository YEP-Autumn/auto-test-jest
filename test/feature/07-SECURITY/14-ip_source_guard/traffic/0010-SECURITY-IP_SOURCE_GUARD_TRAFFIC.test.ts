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
test("IP Source Guard 丢弃源 MAC 与静态绑定不匹配的报文", async () => {
  const spoofed = new PacketBuilder()
    .setEthernet({
      dst: "0011.2233.4466",
      src: "0011.2233.9999",
      type: 0x0800,
    })
    .setIPv4({ src: "10.0.0.2", dst: "2.2.2.2" });

  // 正向 baseline：IP Source Guard 生效前，同报文应可转发
  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet: spoofed,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 10 } },
  });
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: spoofed,
    // 正向 baseline 必须收到全部 10 个报文，避免“未抓到包”被误判为 IPSG 丢弃。
    expected_count: 10,
  });

  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "ip verify source ip-mac",
    "exit",
    `ip source binding mac 0011.2233.4455 vlan 1 ip 10.0.0.2 interface ${Port.A}`,
    "end",
  ]);

  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet: spoofed,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 10 } },
  });
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: spoofed,
    expected_count: 0,
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no ip verify source",
    "exit",
    `no ip source binding mac 0011.2233.4455 vlan 1 ip 10.0.0.2 interface ${Port.A}`,
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
