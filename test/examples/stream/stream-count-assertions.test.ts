/**
 * expected_count 的断言方式与 onCount 回传。
 *
 * 覆盖精确值、EqualTo / GreaterThan / LessThan / Between、未命中、
 * 以及“抓包已启动但没有流量”时的 0 包判据。
 *
 * 运行条件：测试仪 + 拓扑后端，拓扑为 LinkConstraint.stream_ports_direct_links_type_1。
 */

import {
  Between,
  EqualTo,
  GreaterThan,
  LessThan,
  LinkConstraint,
  StreamPort,
  TestHelper,
  type PacketCheckParam,
} from "@/utils";
import { ipv4UdpPacket, runForward, step } from "./support/stream-case";

jest.setTimeout(1000 * 60 * 20);

let testHelper: TestHelper;

beforeAll(async () => {
  testHelper = new TestHelper(LinkConstraint.stream_ports_direct_links_type_1);
  await testHelper.init();
}, 120_000);

afterAll(async () => {
  if (testHelper) await testHelper.destroy();
}, 120_000);

const assertions: {
  name: string;
  expected: PacketCheckParam["expected_count"];
}[] = [
  { name: "精确值 10", expected: 10 },
  { name: "EqualTo(10)", expected: EqualTo(10) },
  { name: "GreaterThan(0)", expected: GreaterThan(0) },
  { name: "GreaterThan(5)", expected: GreaterThan(5) },
  { name: "GreaterThan(9)", expected: GreaterThan(9) },
  { name: "LessThan(20)", expected: LessThan(20) },
  { name: "LessThan(11)", expected: LessThan(11) },
  { name: "Between(10, 10)", expected: Between(10, 10) },
  { name: "Between(8, 12)", expected: Between(8, 12) },
];

test.each(assertions)(
  "发送 10 个报文，expected_count=$name 时校验通过",
  async (item) => {
    const result = await runForward(testHelper, {
      packet: ipv4UdpPacket(),
      expected: ipv4UdpPacket(),
      expectedCount: item.expected,
      transmit: step(10),
    });
    expect(result).toBeTruthy();
  },
);

test("onCount 回传实际匹配数量 10", async () => {
  let matched = 0;
  const result = await runForward(testHelper, {
    packet: ipv4UdpPacket(),
    expected: ipv4UdpPacket(),
    expectedCount: 10,
    transmit: step(10),
    onCount: (count) => {
      matched = count;
    },
  });

  expect(result).toBeTruthy();
  expect(matched).toBe(10);
});

test("发送 10 个报文但期望字段不匹配时，expected_count=0 通过", async () => {
  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet: ipv4UdpPacket(),
    transmit_param: step(1),
  });
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: ipv4UdpPacket(),
    expected_count: 1,
  });
  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();

  const result = await runForward(testHelper, {
    packet: ipv4UdpPacket({ src: "198.51.100.10" }),
    expected: ipv4UdpPacket({ src: "198.51.100.99" }),
    expectedCount: 0,
    transmit: step(10),
  });
  expect(result).toBeTruthy();
});

test("startCapture 后不发送任何报文，expected_count=0 通过", async () => {
  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet: ipv4UdpPacket(),
    transmit_param: step(1),
  });
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: ipv4UdpPacket(),
    expected_count: 1,
  });
  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();

  testHelper.startCapture(StreamPort.B);
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: ipv4UdpPacket(),
    expected_count: 0,
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});

test("发送 10 个报文时 LessThan(10) 校验失败，result=false", async () => {
  const result = await runForward(testHelper, {
    packet: ipv4UdpPacket(),
    expected: ipv4UdpPacket(),
    expectedCount: LessThan(10),
    transmit: step(10),
  });
  expect(result).toBe(false);
});
