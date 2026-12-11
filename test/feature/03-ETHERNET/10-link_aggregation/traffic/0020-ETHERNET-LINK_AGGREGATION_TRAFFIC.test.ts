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
    LinkConstraint.two_devices_topo_links_type_4,
  ).init();
});

afterAll(async () => {
  if (testHelper) {
    await testHelper.destroy();
  }
});

/**
 *
 *                          +--------+                   +--------+
 *                          |        |--PortA <=> PortA--|        |
 *  StreamPort.A <=> PortD--|  DUTA  |                   |  DUTB  |--PortD <=> StreamPort.B
 *                          |        |--PortB <=> PortB--|        |
 *                          +--------+                   +--------+
 *
 */
test("聚合成员故障后剩余成员继续转发流量", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "channel-group 1 mode active",
    "exit",
    `interface ${Port.B}`,
    "channel-group 1 mode active",
    "end",
  ]);

  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "channel-group 1 mode active",
    "exit",
    `interface ${Port.B}`,
    "channel-group 1 mode active",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    "show lacp internal",
    new RegExp(`${Port.A}\\s+.+\\s+bndl`),
    1000 * 30,
  );

  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "shutdown",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    "show lacp internal",
    new RegExp(`${Port.B}\\s+.+\\s+bndl`),
    1000 * 60,
  );
  testHelper.sleep(3000);

  const packet = new PacketBuilder()
    .setEthernet({
      dst: "0011.2233.4466",
      src: "0011.2233.4477",
      type: 0x0800,
    })
    .setIPv4({ src: "10.1.0.2", dst: "10.2.0.2" });

  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 20 } },
  });
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet,
    expected_count: GreaterThan(0),
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no shutdown",
    "no channel-group",
    "exit",
    `interface ${Port.B}`,
    "no channel-group",
    "end",
  ]);

  testHelper.CleanConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "no channel-group",
    "exit",
    `interface ${Port.B}`,
    "no channel-group",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
