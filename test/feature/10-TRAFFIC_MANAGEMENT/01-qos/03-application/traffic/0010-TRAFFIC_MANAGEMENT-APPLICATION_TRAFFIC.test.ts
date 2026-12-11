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
test("接口 QoS service-policy 将匹配流量重标记为 DSCP CS3", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "class-map type qos cm_qos_mark",
    "match dscp af11",
    "exit",
    "policy-map type qos pm_qos_mark",
    "class type qos cm_qos_mark",
    "set dscp cs3",
    "exit",
    "exit",
    `interface ${Port.A}`,
    "service-policy type qos input pm_qos_mark",
    "end",
  ]);

  const packet = new PacketBuilder()
    .setEthernet({
      dst: "0011.2233.4466",
      src: "0011.2233.4455",
      type: 0x0800,
    })
    .setIPv4({ src: "1.1.1.1", dst: "2.2.2.2", tos: 40 });

  const marked = new PacketBuilder()
    .setEthernet({
      dst: "0011.2233.4466",
      src: "0011.2233.4455",
      type: 0x0800,
    })
    .setIPv4({ src: "1.1.1.1", dst: "2.2.2.2", tos: 96 });

  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 10 } },
  });
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: marked,
    expected_count: 10,
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no service-policy type qos input",
    "exit",
    "no policy-map pm_qos_mark",
    "no class-map cm_qos_mark",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
