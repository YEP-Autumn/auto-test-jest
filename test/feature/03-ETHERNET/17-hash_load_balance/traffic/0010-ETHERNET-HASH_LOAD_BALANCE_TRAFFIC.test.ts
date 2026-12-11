import {
  DutHandle,
  GreaterThan,
  LinkConstraint,
  ModifierField,
  ModifierMode,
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
test("LAG 按目的 MAC 变化将流量分担到两个成员链路", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "hash-field port-channel",
    "l2 macda",
    "ip ipda",
    "exit",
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
  testHelper.ReadyCheckDutA(
    "show lacp internal",
    new RegExp(`${Port.B}\\s+.+\\s+bndl`),
    1000 * 30,
  );

  testHelper.ExecConfigDutA(["clear counters"]);

  const packet = new PacketBuilder()
    .setEthernet({
      dst: "00:00:00:11:00:01",
      src: "0011.2233.4455",
      type: 0x0800,
    })
    .setIPv4({ src: "10.1.0.1", dst: "10.2.0.1" });

  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet,
    modifier_param: [
      {
        modifier_field: ModifierField.EthernetII_MAC_DST,
        count: 1200,
        mode: ModifierMode.Increment,
        start_value: "00:00:00:11:00:01",
        step: 1,
      },
      {
        modifier_field: ModifierField.IPv4_IP_DST,
        count: 1200,
        mode: ModifierMode.Increment,
        start_value: "10.2.0.1",
        step: 1,
      },
    ],
    transmit_param: {
      mode: TransmitMode.STEP,
      param: { step_count: 1200 },
    },
  });
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: new PacketBuilder()
      .setEthernet({ src: "0011.2233.4455", type: 0x0800 })
      .setIPv4({ src: "10.1.0.1", dst: "10.2.0.1" }),
    expected_count: GreaterThan(0),
  });

  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    const a = await dut.exec(`show interface ${Port.A}`);
    const b = await dut.exec(`show interface ${Port.B}`);
    const ma = a.match(/Transmitted\s+(\d+)\s+unicast/i);
    const mb = b.match(/Transmitted\s+(\d+)\s+unicast/i);
    if (!ma || !mb) {
      return false;
    }
    return parseInt(ma[1], 10) > 0 && parseInt(mb[1], 10) > 0;
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no channel-group",
    "exit",
    `interface ${Port.B}`,
    "no channel-group",
    "exit",
    "hash-field port-channel",
    "no l2",
    "no ip",
    "exit",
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
