import {
  DutHandle,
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

test("RMON History 采样记录接口入流量包数", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "rmon collection history 2 buckets 5 interval 10 owner test",
    "end",
  ]);
  testHelper.ExecConfigDutA(["clear counters"]);

  const packet = new PacketBuilder()
    .setEthernet({
      dst: "0011.2233.4466",
      src: "0011.2233.4455",
      type: 0x0800,
    })
    .setIPv4({ src: "10.1.0.1", dst: "10.2.0.1" });

  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 100 } },
  });
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet,
    expected_count: 100,
  });
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    for (let i = 0; i < 60; i++) {
      const out = await dut.safeExec("show rmon history");
      const matches = Array.from(
        out.matchAll(/Received\s+\d+\s+octets,\s+(\d+)\s+packets/gi),
      );
      if (matches.some((m) => parseInt(m[1], 10) >= 100)) return true;
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
    return false;
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no rmon collection history 2",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
