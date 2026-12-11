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

function bpduPayload(): Buffer {
  return Buffer.from(
    "0000000000000000000000000000000000000000000000000000000000000000000000",
    "hex",
  );
}

test("l2protocol stp forward 将 STP BPDU 正常转发", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "l2protocol enable",
    `interface ${Port.A}`,
    "l2protocol stp forward",
    "end",
  ]);

  const packet = new PacketBuilder()
    .setDot3({
      dst: "01:80:c2:00:00:00",
      src: "0011.2233.4455",
    })
    .setLLC({ dsap: 0x42, ssap: 0x42, ctrl: 0x03 })
    .setRaw({ payload: bpduPayload() });

  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 10 } },
  });
  const forwarded = new PacketBuilder()
    .setDot3({
      dst: "01:80:c2:00:00:00",
      src: "0011.2233.4455",
    })
    .setLLC({ dsap: 0x42, ssap: 0x42, ctrl: 0x03 });

  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: forwarded,
    expected_count: 10,
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no l2protocol stp",
    "exit",
    "no l2protocol enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
