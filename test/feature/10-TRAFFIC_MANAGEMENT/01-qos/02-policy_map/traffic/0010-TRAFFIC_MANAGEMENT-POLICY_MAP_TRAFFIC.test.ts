import {
  BurstGapUnit,
  BurstRateUnit,
  LessThan,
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
test("QoS policer 对超过 CIR 的流量执行丢弃", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "class-map type qos cm_police_traffic",
    "match dscp af11",
    "exit",
    "policy-map type qos pm_police_traffic",
    "class type qos cm_police_traffic",
    "policer color-blind cir 1000 cbs 2000 conform transmit exceed drop violate drop statistics",
    "exit",
    "exit",
    `interface ${Port.A}`,
    "service-policy type qos input pm_police_traffic",
    "end",
  ]);

  const packet = new PacketBuilder()
    .setEthernet({
      dst: "0011.2233.4466",
      src: "0011.2233.4455",
      type: 0x0800,
    })
    .setIPv4({ src: "1.1.1.1", dst: "2.2.2.2", tos: 40 });

  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet,
    transmit_param: {
      mode: TransmitMode.BURST,
      param: {
        burst_count: 10000,
        burst_size: 1,
        gap: 1,
        gap_unit: BurstGapUnit.NS,
        step_count: 1,
        rate: 100,
        rate_unit: BurstRateUnit.PERCENT,
      },
    },
  });
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet,
    expected_count: LessThan(5000),
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no service-policy type qos input",
    "exit",
    "no policy-map pm_police_traffic",
    "no class-map cm_police_traffic",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
