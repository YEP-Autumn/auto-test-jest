/**
 * 突发发送：A 以 burst_size=1、gap=1ms 发送 100 个报文，B 收到 100 个。
 *
 * 运行条件：测试仪 + 拓扑后端，拓扑为 LinkConstraint.stream_ports_direct_links_type_1。
 */

import {
  BurstGapUnit,
  BurstRateUnit,
  LinkConstraint,
  PacketBuilder,
  StreamPort,
  TestHelper,
  TransmitMode,
} from "@/utils";

jest.setTimeout(1000 * 60 * 10);

let testHelper: TestHelper;

beforeAll(async () => {
  testHelper = new TestHelper(LinkConstraint.stream_ports_direct_links_type_1);
  await testHelper.init();
}, 120_000);

afterAll(async () => {
  if (testHelper) await testHelper.destroy();
}, 120_000);

test("BURST 发送 100 个报文（gap=1ms），StreamPort.B 收到 100 个", async () => {
  testHelper.startCapture(StreamPort.B);

  testHelper.addPktSender({
    port: StreamPort.A,
    packet: new PacketBuilder()
      .setEthernet({
        dst: "00:11:22:33:44:55",
        src: "66:77:88:99:aa:bb",
        type: 0x0800,
      })
      .setIPv4({
        src: "198.51.100.50",
        dst: "203.0.113.60",
        proto: 17,
      })
      .setUDP({ sport: 1234, dport: 5678 }),
    transmit_param: {
      mode: TransmitMode.BURST,
      param: {
        burst_size: 1,
        burst_count: 100,
        gap: 1,
        gap_unit: BurstGapUnit.MS,
        rate: 1000,
        rate_unit: BurstRateUnit.FRAME_PER_SEC,
      },
    },
  });

  let matched = 0;
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: new PacketBuilder()
      .setEthernet({
        dst: "00:11:22:33:44:55",
        src: "66:77:88:99:aa:bb",
        type: 0x0800,
      })
      .setIPv4({ src: "198.51.100.50", dst: "203.0.113.60" }),
    expected_count: 100,
    onCount: (count) => {
      matched = count;
    },
  });

  await testHelper.startTest();

  expect(matched).toBe(100);
  expect(testHelper.result()).toBeTruthy();
});
