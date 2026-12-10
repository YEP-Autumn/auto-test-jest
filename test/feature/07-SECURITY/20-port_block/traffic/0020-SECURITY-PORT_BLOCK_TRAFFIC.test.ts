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
test("port-block broadcast 在出端口阻塞广播报文", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.B}`,
    "port-block broadcast",
    "end",
  ]);

  const broadcast = new PacketBuilder()
    .setEthernet({
      dst: "ff:ff:ff:ff:ff:ff",
      src: "0011.2233.4455",
      type: 0x0800,
    })
    .setIPv4({ src: "10.0.0.1", dst: "255.255.255.255" });

  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet: broadcast,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 10 } },
  });
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: broadcast,
    expected_count: 0,
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.B}`,
    "no port-block broadcast",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
