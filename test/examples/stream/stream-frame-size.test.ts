/**
 * 报文长度：不同 Ethernet 帧长均可完整收发。
 *
 * 通过 Raw 负载把帧长补齐到目标值（Ethernet 14 + IPv4 20 + UDP 8 + Raw）。
 *
 * 运行条件：测试仪 + 拓扑后端，拓扑为 LinkConstraint.stream_ports_direct_links_type_1。
 */

import { LinkConstraint, TestHelper } from "@/utils";
import { ipv4UdpPacket, runForward, step } from "./support/stream-case";

jest.setTimeout(1000 * 60 * 30);

let testHelper: TestHelper;

beforeAll(async () => {
  testHelper = new TestHelper(LinkConstraint.stream_ports_direct_links_type_1);
  await testHelper.init();
}, 120_000);

afterAll(async () => {
  if (testHelper) await testHelper.destroy();
}, 120_000);

const FRAME_OVERHEAD = 14 + 20 + 8;

function packetOfSize(size: number) {
  const payload = Buffer.alloc(size - FRAME_OVERHEAD, 0x5a);
  return ipv4UdpPacket().setRaw({ payload });
}

test.each([64, 128, 256, 512, 1024, 1280, 1518])(
  "帧长 %i 字节的报文可被完整收发",
  async (size) => {
    const result = await runForward(testHelper, {
      packet: packetOfSize(size),
      expected: packetOfSize(size),
      expectedCount: 1,
      transmit: step(1),
    });
    expect(result).toBeTruthy();
  },
);

test("64 字节最小帧连续发送 10 个，全部收到", async () => {
  const result = await runForward(testHelper, {
    packet: packetOfSize(64),
    expected: packetOfSize(64),
    expectedCount: 10,
    transmit: step(10),
  });
  expect(result).toBeTruthy();
});

test("1518 字节最大标准帧连续发送 10 个，全部收到", async () => {
  const result = await runForward(testHelper, {
    packet: packetOfSize(1518),
    expected: packetOfSize(1518),
    expectedCount: 10,
    transmit: step(10),
  });
  expect(result).toBeTruthy();
});
