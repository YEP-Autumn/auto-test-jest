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
let bpduBefore = 0;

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

test("CPU 流量统计记录上送 CPU 的 BPDU 报文", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "cpu-traffic-limit reason bpdu rate 100",
    "end",
  ]);

  const bpdu = new PacketBuilder()
    .setDot3({
      dst: "01:80:c2:00:00:00",
      src: "0011.2233.4455",
    })
    .setLLC({ dsap: 0x42, ssap: 0x42, ctrl: 0x03 })
    .setRaw({ payload: Buffer.alloc(35, 0) });

  // design:counter-baseline — 先记录发送前计数，再验证发送后增量
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    const out = await dut.safeExec("show cpu traffic-statistics receive all");
    const m = out.match(/\bbpdu\s+(\d+)/i);
    bpduBefore = m ? parseInt(m[1], 10) : 0;
    return true;
  });

  testHelper.addPktSender({
    port: StreamPort.A,
    packet: bpdu,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 100 } },
  });
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    for (let i = 0; i < 30; i++) {
      const out = await dut.safeExec("show cpu traffic-statistics receive all");
      const m = out.match(/\bbpdu\s+(\d+)/i);
      if (m && parseInt(m[1], 10) > bpduBefore) return true;
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
    return false;
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no cpu-traffic-limit reason bpdu rate",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
