/**
 * 停止发送：长 BURST 在发送完成前 stopStream、发送前 stop、重复 stop。
 *
 * 不使用 TIME / CONTINUOUS 满线速发送，避免测试仪抓包缓冲区被 65535 个报文打满。
 *
 * 运行条件：测试仪 + 拓扑后端，拓扑为 LinkConstraint.stream_ports_direct_links_type_1。
 */

import {
  Between,
  BurstGapUnit,
  LinkConstraint,
  StreamPort,
  TestHelper,
} from "@/utils";
import { burst, ipv4UdpPacket, step } from "./support/stream-case";

jest.setTimeout(1000 * 60 * 30);

let testHelper: TestHelper;

beforeAll(async () => {
  testHelper = new TestHelper(LinkConstraint.stream_ports_direct_links_type_1);
  await testHelper.init();
}, 120_000);

afterAll(async () => {
  if (testHelper) await testHelper.destroy();
}, 120_000);

async function runBurstStop(count: number, gapMs: number): Promise<void> {
  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet: ipv4UdpPacket(),
    transmit_param: burst({
      count,
      gap: gapMs,
      gapUnit: BurstGapUnit.MS,
    }),
    wait_for_completion: false,
  });
  testHelper.stopStream(StreamPort.A);

  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: ipv4UdpPacket(),
    expected_count: Between(1, count),
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
}

test("1000 个长 BURST 在发送完成前 stopStream，收到数量小于 1000", async () => {
  await runBurstStop(1000, 10);
});

test("500 个长 BURST 在发送完成前 stopStream，收到数量小于 500", async () => {
  await runBurstStop(500, 20);
});

test("50 个长 BURST 在发送完成前 stopStream，收到数量小于 50", async () => {
  await runBurstStop(50, 100);
});

test("发送前先 stopStream 不会影响后续正常收发", async () => {
  testHelper.stopStream(StreamPort.A);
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
});

test("连续两次 stopStream 保持幂等，已收报文仍可校验", async () => {
  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet: ipv4UdpPacket(),
    transmit_param: burst({
      count: 1000,
      gap: 10,
      gapUnit: BurstGapUnit.MS,
    }),
    wait_for_completion: false,
  });
  testHelper.stopStream(StreamPort.A);
  testHelper.stopStream(StreamPort.A);

  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: ipv4UdpPacket(),
    expected_count: Between(1, 1000),
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
