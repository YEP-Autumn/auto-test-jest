/**
 * 发送模式与发送参数：STEP / BURST。
 *
 * 覆盖 step_count、burst_size/burst_count、gap 单位、rate 单位、发送时长、
 * 连续发送后 stopStream、wait_time / wait_for_completion / wait_timeout_ms。
 *
 * 运行条件：测试仪 + 拓扑后端，拓扑为 LinkConstraint.stream_ports_direct_links_type_1。
 */

import {
  Between,
  BurstGapUnit,
  BurstRateUnit,
  LinkConstraint,
  TestHelper,
} from "@/utils";
import { burst, ipv4UdpPacket, runForward, step } from "./support/stream-case";

jest.setTimeout(1000 * 60 * 20);

let testHelper: TestHelper;

beforeAll(async () => {
  testHelper = new TestHelper(LinkConstraint.stream_ports_direct_links_type_1);
  await testHelper.init();
}, 120_000);

afterAll(async () => {
  if (testHelper) await testHelper.destroy();
}, 120_000);

test.each([1, 2, 5, 10, 20, 50, 100])(
  "STEP step_count=%i：A 发送 N 个，B 收到 N 个",
  async (count) => {
    const result = await runForward(testHelper, {
      packet: ipv4UdpPacket(),
      expected: ipv4UdpPacket(),
      expectedCount: count,
      transmit: step(count),
    });
    expect(result).toBeTruthy();
  },
);

const burstCases = [
  { size: 1, count: 10, total: 10 },
  { size: 2, count: 5, total: 10 },
  { size: 5, count: 4, total: 20 },
  { size: 10, count: 2, total: 20 },
  { size: 10, count: 10, total: 100 },
];

test.each(burstCases)(
  "BURST burst_size=$size × burst_count=$count：B 收到 $total 个",
  async (item) => {
    const result = await runForward(testHelper, {
      packet: ipv4UdpPacket(),
      expected: ipv4UdpPacket(),
      expectedCount: item.total,
      transmit: burst({ size: item.size, count: item.count }),
    });
    expect(result).toBeTruthy();
  },
);

const gapCases = [
  { gap: 1, unit: BurstGapUnit.MS, count: 10 },
  { gap: 500, unit: BurstGapUnit.US, count: 10 },
  { gap: 100_000, unit: BurstGapUnit.NS, count: 10 },
  { gap: 1, unit: BurstGapUnit.SEC, count: 2 },
];

test.each(gapCases)(
  "BURST gap=$gap $unit：B 收到 $count 个报文",
  async (item) => {
    const result = await runForward(testHelper, {
      packet: ipv4UdpPacket(),
      expected: ipv4UdpPacket(),
      expectedCount: item.count,
      transmit: burst({
        count: item.count,
        gap: item.gap,
        gapUnit: item.unit,
      }),
    });
    expect(result).toBeTruthy();
  },
);

const rateCases = [
  { rate: 1000, unit: BurstRateUnit.FRAME_PER_SEC },
  { rate: 100_000, unit: BurstRateUnit.BYTE_PER_SEC },
  { rate: 10, unit: BurstRateUnit.PERCENT },
];

test.each(rateCases)(
  "BURST rate=$rate $unit：B 收到 10 个报文",
  async (item) => {
    const result = await runForward(testHelper, {
      packet: ipv4UdpPacket(),
      expected: ipv4UdpPacket(),
      expectedCount: 10,
      transmit: burst({
        count: 10,
        rate: item.rate,
        rateUnit: item.unit,
      }),
    });
    expect(result).toBeTruthy();
  },
);

test("STEP wait_time=0 时仍能正常收发 10 个报文", async () => {
  const result = await runForward(testHelper, {
    packet: ipv4UdpPacket(),
    expected: ipv4UdpPacket(),
    expectedCount: 10,
    transmit: step(10),
    waitTime: 0,
  });
  expect(result).toBeTruthy();
});

test("STEP wait_time=500 时仍能正常收发 10 个报文", async () => {
  const result = await runForward(testHelper, {
    packet: ipv4UdpPacket(),
    expected: ipv4UdpPacket(),
    expectedCount: 10,
    transmit: step(10),
    waitTime: 500,
  });
  expect(result).toBeTruthy();
});

test("STEP wait_for_completion=false 时发送启动后仍能收到 10 个报文", async () => {
  const result = await runForward(testHelper, {
    packet: ipv4UdpPacket(),
    expected: ipv4UdpPacket(),
    expectedCount: 10,
    transmit: step(10),
    waitForCompletion: false,
  });
  expect(result).toBeTruthy();
});

test("STEP wait_timeout_ms 显式设置时不影响实际收包数", async () => {
  const result = await runForward(testHelper, {
    packet: ipv4UdpPacket(),
    expected: ipv4UdpPacket(),
    expectedCount: 10,
    transmit: step(10),
    waitForCompletion: true,
    waitTimeoutMs: 60_000,
  });
  expect(result).toBeTruthy();
});

test("BURST 长间隔发送 2 个报文（gap=1s）时数量在预期区间内", async () => {
  const result = await runForward(testHelper, {
    packet: ipv4UdpPacket(),
    expected: ipv4UdpPacket(),
    expectedCount: Between(1, 3),
    transmit: burst({
      count: 2,
      gap: 1,
      gapUnit: BurstGapUnit.SEC,
    }),
  });
  expect(result).toBeTruthy();
});

test("STEP 发送 512 字节报文时仍可被完整转发和解析", async () => {
  // Ethernet(14) + IPv4(20) + UDP(8) + Raw(470) = 512 字节
  const payload = Buffer.alloc(470, 0x5a);
  const packet = ipv4UdpPacket().setRaw({ payload });
  const result = await runForward(testHelper, {
    packet,
    expected: ipv4UdpPacket().setRaw({ payload }),
    expectedCount: 1,
    transmit: step(1),
  });
  expect(result).toBeTruthy();
});
