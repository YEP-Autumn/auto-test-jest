/**
 * 多流隔离：连续多组收发，每组使用不同字段并分别校验数量。
 *
 * 用于验证上一组抓包不会残留到下一组，以及不同 IP / 端口 / MAC 的流可以
 * 被独立识别。
 *
 * 运行条件：测试仪 + 拓扑后端，拓扑为 LinkConstraint.stream_ports_direct_links_type_1。
 */

import { LinkConstraint, PacketBuilder, TestHelper } from "@/utils";
import {
  burst,
  ipv4UdpPacket,
  MAC,
  runForward,
  step,
} from "./support/stream-case";

jest.setTimeout(1000 * 60 * 30);

let testHelper: TestHelper;

beforeAll(async () => {
  testHelper = new TestHelper(LinkConstraint.stream_ports_direct_links_type_1);
  await testHelper.init();
}, 120_000);

afterAll(async () => {
  if (testHelper) await testHelper.destroy();
}, 120_000);

test("两条 IPv4 流各 10 个报文，分别精确命中 10 次", async () => {
  const first = await runForward(testHelper, {
    packet: ipv4UdpPacket({ src: "198.51.100.10" }),
    expected: ipv4UdpPacket({ src: "198.51.100.10" }),
    expectedCount: 10,
    transmit: step(10),
  });
  expect(first).toBeTruthy();

  const second = await runForward(testHelper, {
    packet: ipv4UdpPacket({ src: "198.51.100.20" }),
    expected: ipv4UdpPacket({ src: "198.51.100.20" }),
    expectedCount: 10,
    transmit: step(10),
  });
  expect(second).toBeTruthy();
});

test("两条 UDP 端口流 5/15 个报文，数量互不影响", async () => {
  const first = await runForward(testHelper, {
    packet: ipv4UdpPacket({ sport: 5001 }),
    expected: ipv4UdpPacket({ sport: 5001 }),
    expectedCount: 5,
    transmit: step(5),
  });
  expect(first).toBeTruthy();

  const second = await runForward(testHelper, {
    packet: ipv4UdpPacket({ sport: 5002 }),
    expected: ipv4UdpPacket({ sport: 5002 }),
    expectedCount: 15,
    transmit: step(15),
  });
  expect(second).toBeTruthy();
});

test("两条 TCP 端口流 10/20 个报文，分别按端口识别", async () => {
  const packet = (sport: number) =>
    new PacketBuilder()
      .setEthernet({ ...MAC, type: 0x0800 })
      .setIPv4({ src: "198.51.100.30", dst: "203.0.113.30", proto: 6 })
      .setTCP({ sport, dport: 443 });

  const first = await runForward(testHelper, {
    packet: packet(6001),
    expected: new PacketBuilder().setTCP({ sport: 6001 }),
    expectedCount: 10,
    transmit: step(10),
  });
  expect(first).toBeTruthy();

  const second = await runForward(testHelper, {
    packet: packet(6002),
    expected: new PacketBuilder().setTCP({ sport: 6002 }),
    expectedCount: 20,
    transmit: step(20),
  });
  expect(second).toBeTruthy();
});

test("两条不同源 MAC 的流 8/12 个报文，分别按 MAC 识别", async () => {
  const packet = (src: string) =>
    new PacketBuilder()
      .setEthernet({ dst: MAC.dst, src, type: 0x0800 })
      .setIPv4({ src: "198.51.100.40", dst: "203.0.113.40", proto: 17 })
      .setUDP({ sport: 7000, dport: 7001 });

  const first = await runForward(testHelper, {
    packet: packet("00:aa:bb:cc:dd:01"),
    expected: new PacketBuilder().setEthernet({
      src: "00:aa:bb:cc:dd:01",
    }),
    expectedCount: 8,
    transmit: step(8),
  });
  expect(first).toBeTruthy();

  const second = await runForward(testHelper, {
    packet: packet("00:aa:bb:cc:dd:02"),
    expected: new PacketBuilder().setEthernet({
      src: "00:aa:bb:cc:dd:02",
    }),
    expectedCount: 12,
    transmit: step(12),
  });
  expect(second).toBeTruthy();
});

test("连续三条流 5/10/15 个报文，每组独立校验", async () => {
  for (const item of [
    { src: "198.51.100.51", count: 5 },
    { src: "198.51.100.52", count: 10 },
    { src: "198.51.100.53", count: 15 },
  ]) {
    const ok = await runForward(testHelper, {
      packet: ipv4UdpPacket({ src: item.src }),
      expected: ipv4UdpPacket({ src: item.src }),
      expectedCount: item.count,
      transmit: step(item.count),
    });
    expect(ok).toBeTruthy();
  }
});

test("STEP 流与 BURST 流混合时各自数量正确", async () => {
  const stepFlow = await runForward(testHelper, {
    packet: ipv4UdpPacket({ src: "198.51.100.61" }),
    expected: ipv4UdpPacket({ src: "198.51.100.61" }),
    expectedCount: 10,
    transmit: step(10),
  });
  expect(stepFlow).toBeTruthy();

  const burstFlow = await runForward(testHelper, {
    packet: ipv4UdpPacket({ src: "198.51.100.62" }),
    expected: ipv4UdpPacket({ src: "198.51.100.62" }),
    expectedCount: 20,
    transmit: burst({ count: 20 }),
  });
  expect(burstFlow).toBeTruthy();
});

test("100 个报文的大流与 1 个报文的小流互不影响", async () => {
  const large = await runForward(testHelper, {
    packet: ipv4UdpPacket({ src: "198.51.100.71" }),
    expected: ipv4UdpPacket({ src: "198.51.100.71" }),
    expectedCount: 100,
    transmit: step(100),
  });
  expect(large).toBeTruthy();

  const small = await runForward(testHelper, {
    packet: ipv4UdpPacket({ src: "198.51.100.72" }),
    expected: ipv4UdpPacket({ src: "198.51.100.72" }),
    expectedCount: 1,
    transmit: step(1),
  });
  expect(small).toBeTruthy();
});

test("同一 IP、不同 UDP 源端口的流分别命中 10 次", async () => {
  const first = await runForward(testHelper, {
    packet: ipv4UdpPacket({ src: "198.51.100.80", sport: 8001 }),
    expected: ipv4UdpPacket({ src: "198.51.100.80", sport: 8001 }),
    expectedCount: 10,
    transmit: step(10),
  });
  expect(first).toBeTruthy();

  const second = await runForward(testHelper, {
    packet: ipv4UdpPacket({ src: "198.51.100.80", sport: 8002 }),
    expected: ipv4UdpPacket({ src: "198.51.100.80", sport: 8002 }),
    expectedCount: 10,
    transmit: step(10),
  });
  expect(second).toBeTruthy();
});
