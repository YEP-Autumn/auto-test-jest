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
test("端口安全违规动作 restrict 丢弃未授权源 MAC 流量", async () => {
  const packet = new PacketBuilder()
    .setEthernet({
      dst: "00:00:00:00:00:01",
      src: "00:00:00:00:00:02",
      type: 0x0800,
    })
    .setIPv4({ src: "1.1.1.1", dst: "2.2.2.2" });

  // 正向 baseline：先证明同一拓扑、同一报文可以转发，再验证策略丢弃
  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 10 } },
  });
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet,
    // 正向 baseline 必须收到全部 10 个报文，避免“未抓到包”被误判为策略丢弃。
    expected_count: 10,
  });

  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "switchport port-security",
    "switchport port-security maximum 0",
    "switchport port-security violation restrict",
    "switchport port-security mac-address 0011.2233.4455 vlan 1",
    "end",
  ]);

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
    "no switchport port-security mac-address 0011.2233.4455 vlan 1",
    "no switchport port-security maximum",
    "no switchport port-security violation",
    "no switchport port-security",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
