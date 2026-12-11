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

function bpduPayload(): Buffer {
  return Buffer.from(
    "0000000000000000000000000000000000000000000000000000000000000000000000",
    "hex",
  );
}

test("l2protocol stp discard 将 STP BPDU 丢弃", async () => {
  const packet = new PacketBuilder()
    .setDot3({
      dst: "01:80:c2:00:00:00",
      src: "0011.2233.4455",
    })
    .setLLC({ dsap: 0x42, ssap: 0x42, ctrl: 0x03 })
    .setRaw({ payload: bpduPayload() });

  // 设备可能对 BPDU 做填充/截断，checker 只校验 Dot3 + LLC，不绑定 RAW 长度
  const checkPacket = new PacketBuilder()
    .setDot3({
      dst: "01:80:c2:00:00:00",
      src: "0011.2233.4455",
    })
    .setLLC({ dsap: 0x42, ssap: 0x42, ctrl: 0x03 });

  // 正向 baseline：关闭两端 STP 端口状态，显式配置 stp forward，证明 BPDU 可被转发/捕获
  testHelper.ExecConfigDutA([
    "configure terminal",
    "l2protocol enable",
    `interface ${Port.A}`,
    "spanning-tree port disable",
    "l2protocol stp forward",
    "exit",
    `interface ${Port.B}`,
    "spanning-tree port disable",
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
    packet: checkPacket,
    expected_count: GreaterThan(0),
  });

  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "l2protocol stp discard",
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
    packet: checkPacket,
    expected_count: 0,
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no l2protocol stp",
    "spanning-tree port enable",
    "exit",
    `interface ${Port.B}`,
    "spanning-tree port enable",
    "exit",
    "no l2protocol enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
