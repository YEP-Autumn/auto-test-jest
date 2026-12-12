/**
 * TestHelper 的 StreamPort 使用方式。
 *
 * 验证测试脚本只传 `StreamPort.A/B` 时，动作层会按注册顺序把逻辑端口交给
 * TrafficSession，并最终落到正确的物理端点。用内存后端替代测试仪，配合
 * fake timers 跳过 PacketSender 的固定等待。
 */

import { PacketBuilder, StreamPort, TestHelper, TransmitMode } from "@/utils";
import type { StreamPortConfig } from "@/utils/domain/traffic/stream-port";
import { TrafficResource } from "@/utils/runtime/resources/traffic-resource";
import { createSessionFixture } from "./support/fake-traffic";

jest.setTimeout(1000 * 10);

const slots: StreamPortConfig[] = [
  {
    provider: "renix",
    address: "//172.16.254.11/5/1",
    topology: { device: "172.16.9.105", if_index: 47 },
  },
  {
    provider: "renix",
    address: "//172.16.254.11/5/2",
    topology: { device: "172.16.9.105", if_index: 48 },
  },
];

test("startCapture / addPktSender / addPktChecker / stopStream 都按逻辑端口解析", async () => {
  jest.useFakeTimers();

  const fixture = createSessionFixture(slots);
  const traffic = new TrafficResource(() => fixture.session);
  const testHelper = new TestHelper(undefined, { traffic });

  const packet = new PacketBuilder().setEthernet({
    dst: "00:00:00:11:22:44",
    src: "00:00:00:11:22:33",
    type: 0x0800,
  });
  fixture.backend("renix").captured = [{ layers: packet.toSpec().layers }];

  try {
    // B 抓包，A 发送，再由 B 校验；全部只出现逻辑端口。
    testHelper.startCapture(StreamPort.B);
    testHelper.addPktSender({
      port: StreamPort.A,
      packet,
      transmit_param: {
        mode: TransmitMode.STEP,
        param: { step_count: 1 },
      },
      wait_time: 0,
    });
    testHelper.stopStream(StreamPort.A);
    testHelper.addPktChecker({
      port: StreamPort.B,
      packet,
      expected_count: 1,
    });

    const running = testHelper.startTest();
    await jest.runAllTimersAsync();
    await running;
  } finally {
    jest.useRealTimers();
  }

  expect(testHelper.result()).toBe(true);

  const renix = fixture.backend("renix");
  // startTest 时只预约 A/B 两个逻辑端口，地址来自 traffic.ports 的数组顺序。
  expect(renix.reserved.map((port) => port.address).sort()).toEqual([
    "//172.16.254.11/5/1",
    "//172.16.254.11/5/2",
  ]);
  expect(renix.captureStarts.map((port) => port.address)).toEqual([
    "//172.16.254.11/5/2",
  ]);
  expect(renix.sends).toHaveLength(1);
  expect(renix.sends[0].port.address).toBe("//172.16.254.11/5/1");
  expect(renix.sends[0].options?.transmit).toEqual({
    mode: TransmitMode.STEP,
    param: { step_count: 1 },
  });
  expect(renix.stopped.map((port) => port.address)).toEqual([
    "//172.16.254.11/5/1",
  ]);
  // addPktChecker 自动 stopCapture + readCapture。
  expect(renix.captureStops.map((port) => port.address)).toEqual([
    "//172.16.254.11/5/2",
  ]);
  expect(renix.readCalls.map((port) => port.address)).toEqual([
    "//172.16.254.11/5/2",
  ]);

  await testHelper.destroy();
});

test("只使用逻辑端口时不会触发 DUT 连接", async () => {
  const fixture = createSessionFixture(slots);
  const testHelper = new TestHelper(undefined, {
    traffic: new TrafficResource(() => fixture.session),
  });

  testHelper.startCapture(StreamPort.A);
  await testHelper.startTest();

  expect(testHelper.result()).toBe(true);
  expect(fixture.backend("renix").captureStarts).toHaveLength(1);

  await testHelper.destroy();
});
