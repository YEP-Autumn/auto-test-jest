/**
 * 多次抓包周期：同一对端口连续执行多轮 startCapture / 发送 / 校验。
 *
 * 验证每轮抓包状态独立，不会把上一轮的报文带入下一轮。
 *
 * 运行条件：测试仪 + 拓扑后端，拓扑为 LinkConstraint.stream_ports_direct_links_type_1。
 */

import { LinkConstraint, StreamPort, TestHelper } from "@/utils";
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

test("两轮抓包各发送 1 个报文，每轮只命中 1 个", async () => {
  for (const src of ["198.51.100.101", "198.51.100.102"]) {
    const ok = await runForward(testHelper, {
      packet: ipv4UdpPacket({ src }),
      expected: ipv4UdpPacket({ src }),
      expectedCount: 1,
      transmit: step(1),
    });
    expect(ok).toBeTruthy();
  }
});

test("三轮抓包分别发送 5/10/15 个报文，数量逐轮独立", async () => {
  for (const item of [
    { src: "198.51.100.111", count: 5 },
    { src: "198.51.100.112", count: 10 },
    { src: "198.51.100.113", count: 15 },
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

test("同一个字段在两轮抓包中分别命中 10 次和 20 次", async () => {
  const first = await runForward(testHelper, {
    packet: ipv4UdpPacket({ src: "198.51.100.121" }),
    expected: ipv4UdpPacket({ src: "198.51.100.121" }),
    expectedCount: 10,
    transmit: step(10),
  });
  expect(first).toBeTruthy();

  const second = await runForward(testHelper, {
    packet: ipv4UdpPacket({ src: "198.51.100.121" }),
    expected: ipv4UdpPacket({ src: "198.51.100.121" }),
    expectedCount: 20,
    transmit: step(20),
  });
  expect(second).toBeTruthy();
});

test("正向基线、0 包、再正向三轮回合互不干扰", async () => {
  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet: ipv4UdpPacket({ src: "198.51.100.131" }),
    transmit_param: step(1),
  });
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: ipv4UdpPacket({ src: "198.51.100.131" }),
    expected_count: 1,
  });
  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();

  testHelper.startCapture(StreamPort.B);
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: ipv4UdpPacket({ src: "198.51.100.131" }),
    expected_count: 0,
  });
  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();

  const again = await runForward(testHelper, {
    packet: ipv4UdpPacket({ src: "198.51.100.131" }),
    expected: ipv4UdpPacket({ src: "198.51.100.131" }),
    expectedCount: 5,
    transmit: step(5),
  });
  expect(again).toBeTruthy();
});

test("StreamPort.B 发送、StreamPort.A 连续抓包两轮", async () => {
  const first = await runForward(testHelper, {
    sendPort: StreamPort.B,
    capturePort: StreamPort.A,
    packet: ipv4UdpPacket({ src: "198.51.100.141" }),
    expected: ipv4UdpPacket({ src: "198.51.100.141" }),
    expectedCount: 5,
    transmit: step(5),
  });
  expect(first).toBeTruthy();

  const second = await runForward(testHelper, {
    sendPort: StreamPort.B,
    capturePort: StreamPort.A,
    packet: ipv4UdpPacket({ src: "198.51.100.142" }),
    expected: ipv4UdpPacket({ src: "198.51.100.142" }),
    expectedCount: 10,
    transmit: step(10),
  });
  expect(second).toBeTruthy();
});

test("三轮抓包通过 onCount 分别回传实际匹配数", async () => {
  for (const item of [
    { src: "198.51.100.151", count: 2 },
    { src: "198.51.100.152", count: 4 },
    { src: "198.51.100.153", count: 6 },
  ]) {
    let matched = 0;
    const ok = await runForward(testHelper, {
      packet: ipv4UdpPacket({ src: item.src }),
      expected: ipv4UdpPacket({ src: item.src }),
      expectedCount: item.count,
      transmit: step(item.count),
      onCount: (count) => {
        matched = count;
      },
    });
    expect(ok).toBeTruthy();
    expect(matched).toBe(item.count);
  }
});
