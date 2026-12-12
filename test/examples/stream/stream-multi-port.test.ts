/**
 * 反向与双向收发：StreamPort.B 发送、StreamPort.A 接收。
 *
 * 验证逻辑端口可以任意组合，而不是只能 A 发 B 收。
 *
 * 运行条件：测试仪 + 拓扑后端，拓扑为 LinkConstraint.stream_ports_direct_links_type_1。
 */

import { BurstGapUnit, LinkConstraint, StreamPort, TestHelper } from "@/utils";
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

test("StreamPort.B 发送 1 个报文，StreamPort.A 收到 1 个", async () => {
  const result = await runForward(testHelper, {
    sendPort: StreamPort.B,
    capturePort: StreamPort.A,
    packet: ipv4UdpPacket({ src: "198.51.100.201" }),
    expected: ipv4UdpPacket({ src: "198.51.100.201" }),
    expectedCount: 1,
    transmit: step(1),
  });
  expect(result).toBeTruthy();
});

test("StreamPort.B 发送 10 个报文，StreamPort.A 收到 10 个", async () => {
  let matched = 0;
  const result = await runForward(testHelper, {
    sendPort: StreamPort.B,
    capturePort: StreamPort.A,
    packet: ipv4UdpPacket({ src: "198.51.100.202" }),
    expected: ipv4UdpPacket({ src: "198.51.100.202" }),
    expectedCount: 10,
    transmit: step(10),
    onCount: (count) => {
      matched = count;
    },
  });
  expect(result).toBeTruthy();
  expect(matched).toBe(10);
});

test("StreamPort.B 突发发送 20 个报文，StreamPort.A 收到 20 个", async () => {
  const result = await runForward(testHelper, {
    sendPort: StreamPort.B,
    capturePort: StreamPort.A,
    packet: ipv4UdpPacket({ src: "198.51.100.203" }),
    expected: ipv4UdpPacket({ src: "198.51.100.203" }),
    expectedCount: 20,
    transmit: burst({ count: 20, gap: 1, gapUnit: BurstGapUnit.MS }),
  });
  expect(result).toBeTruthy();
});

test("先 A->B 再 B->A，两个方向各收到 10 个报文", async () => {
  const aToB = await runForward(testHelper, {
    sendPort: StreamPort.A,
    capturePort: StreamPort.B,
    packet: ipv4UdpPacket({ src: "198.51.100.210" }),
    expected: ipv4UdpPacket({ src: "198.51.100.210" }),
    expectedCount: 10,
    transmit: step(10),
  });
  expect(aToB).toBeTruthy();

  const bToA = await runForward(testHelper, {
    sendPort: StreamPort.B,
    capturePort: StreamPort.A,
    packet: ipv4UdpPacket({ src: "198.51.100.211" }),
    expected: ipv4UdpPacket({ src: "198.51.100.211" }),
    expectedCount: 10,
    transmit: step(10),
  });
  expect(bToA).toBeTruthy();
});
