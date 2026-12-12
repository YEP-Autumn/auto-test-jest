/**
 * TrafficSession：把 StreamPort 令牌编排到具体后端。
 *
 * 覆盖端口预约/去重、抓包状态、发送参数透传、同物理端口的串行化以及
 * close 释放。后端由 support/fake-traffic.ts 提供，不需要真实测试仪。
 */

import { FieldType, StreamPort } from "@/utils";
import type { PacketSpec } from "@/utils/domain/packet/model";
import {
  ModifierField,
  ModifierMode,
  TransmitMode,
} from "@/utils/domain/packet/types";
import type { StreamPortConfig } from "@/utils/domain/traffic/stream-port";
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
  {
    provider: "stream-linux",
    address: "eth1",
    topology: { device: "172.16.9.110", if_index: 305 },
  },
];

const packet: PacketSpec = { layers: [] };

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

test("init 预约本用例用到的逻辑端口，同一物理端点只预约一次", async () => {
  const fixture = createSessionFixture(slots);
  await fixture.session.init([StreamPort.A, StreamPort.B]);

  expect(fixture.backend("renix").initCalls).toBe(1);
  expect(fixture.backend("renix").reserved).toEqual([
    {
      provider: "renix",
      address: "//172.16.254.11/5/1",
      http: {
        host: "172.16.9.1",
        port: "8001",
        username: "test",
        password: "autotest",
      },
    },
    {
      provider: "renix",
      address: "//172.16.254.11/5/2",
      http: {
        host: "172.16.9.1",
        port: "8001",
        username: "test",
        password: "autotest",
      },
    },
  ]);

  // A/B 指向同一个物理端口时，第二个逻辑端口复用已有预约。
  const duplicated = createSessionFixture([slots[0], slots[0]]);
  await duplicated.session.init([StreamPort.A, StreamPort.B]);
  expect(duplicated.backend("renix").reserved).toHaveLength(1);
});

test("抓包动作按逻辑端口解析到对应端点，并记录 started 状态", async () => {
  const fixture = createSessionFixture(slots);
  await fixture.session.init([StreamPort.A, StreamPort.B]);

  expect(fixture.session.wasCaptureStarted(StreamPort.B)).toBe(false);

  await fixture.session.startCapture(StreamPort.B);
  expect(fixture.backend("renix").captureStarts).toEqual([
    {
      provider: "renix",
      address: "//172.16.254.11/5/2",
      http: {
        host: "172.16.9.1",
        port: "8001",
        username: "test",
        password: "autotest",
      },
    },
  ]);
  expect(fixture.session.wasCaptureStarted(StreamPort.B)).toBe(true);
  expect(fixture.session.wasCaptureStarted(StreamPort.A)).toBe(false);

  // 每个 test 开始前由 TestHelper 调用，避免上次用例的抓包状态放行本次断言。
  fixture.session.resetCaptureState();
  expect(fixture.session.wasCaptureStarted(StreamPort.B)).toBe(false);

  fixture.backend("renix").captured = [
    {
      layers: [
        {
          type: FieldType.EthernetII,
          field: { ether: { src: null, dst: null } },
        },
      ],
    },
  ];
  await fixture.session.stopCapture(StreamPort.B);
  await expect(fixture.session.readCapture(StreamPort.B)).resolves.toEqual(
    fixture.backend("renix").captured,
  );
  expect(fixture.backend("renix").captureStops).toHaveLength(1);
  expect(fixture.backend("renix").readCalls).toHaveLength(1);
});

test("startTransmit 透传报文/修饰符/发送模式，并返回可等待的 handle", async () => {
  const fixture = createSessionFixture(slots);
  await fixture.session.init([StreamPort.A]);

  const options = {
    modifiers: [
      {
        modifier_field: ModifierField.IPv4_IP_SRC,
        mode: ModifierMode.Increment,
        start_value: "192.0.2.1",
        step: 1,
        count: 4,
      },
    ],
    transmit: {
      mode: TransmitMode.STEP,
      param: { step_count: 4 },
    },
  };

  const handle = await fixture.session.startTransmit(
    StreamPort.A,
    packet,
    options,
  );
  expect(fixture.backend("renix").sends).toEqual([
    {
      port: {
        provider: "renix",
        address: "//172.16.254.11/5/1",
        http: {
          host: "172.16.9.1",
          port: "8001",
          username: "test",
          password: "autotest",
        },
      },
      packet,
      options,
    },
  ]);

  await handle.wait(1234);
  await fixture.session.waitTransmit(StreamPort.A, 5678);
  expect(fixture.backend("renix").handleWaits).toEqual([1234]);
  expect(fixture.backend("renix").waitCalls).toEqual([
    {
      port: {
        provider: "renix",
        address: "//172.16.254.11/5/1",
        http: {
          host: "172.16.9.1",
          port: "8001",
          username: "test",
          password: "autotest",
        },
      },
      timeoutMs: 5678,
    },
  ]);
});

test("stopStream 只停止逻辑端口对应的发送", async () => {
  const fixture = createSessionFixture(slots);
  await fixture.session.init([StreamPort.A, StreamPort.B]);

  await fixture.session.stopTransmit(StreamPort.B);

  expect(fixture.backend("renix").stopped).toEqual([
    {
      provider: "renix",
      address: "//172.16.254.11/5/2",
      http: {
        host: "172.16.9.1",
        port: "8001",
        username: "test",
        password: "autotest",
      },
    },
  ]);
});

test("同一物理端点上的操作按注册顺序串行执行", async () => {
  const fixture = createSessionFixture([slots[0], slots[0]]);
  await fixture.session.init([StreamPort.A, StreamPort.B]);

  const events: string[] = [];
  let release: () => void = () => undefined;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });

  fixture.backend("renix").startCapture = async () => {
    events.push("capture:begin");
    await gate;
    events.push("capture:end");
  };
  fixture.backend("renix").stopCapture = async () => {
    events.push("stop");
  };

  const capture = fixture.session.startCapture(StreamPort.A);
  const stop = fixture.session.stopCapture(StreamPort.B);
  await flush();

  // A/B 是不同逻辑端口，但映射到同一物理端点，stop 必须等 capture 完成。
  expect(events).toEqual(["capture:begin"]);

  release();
  await Promise.all([capture, stop]);
  expect(events).toEqual(["capture:begin", "capture:end", "stop"]);
});

test("capabilities 按逻辑端口对应的 provider 返回", async () => {
  const fixture = createSessionFixture(slots);

  expect(fixture.session.capabilities(StreamPort.A)).toMatchObject({
    provider: "renix",
    transport: "http",
  });
  expect(fixture.session.capabilities(StreamPort.C)).toMatchObject({
    provider: "stream-linux",
    transport: "grpc",
  });
});

test("close 释放已预约端口并关闭后端，重复调用保持幂等", async () => {
  const fixture = createSessionFixture(slots);
  await fixture.session.init([StreamPort.A, StreamPort.C]);

  await fixture.session.close();
  expect(fixture.backend("renix").released).toHaveLength(1);
  expect(fixture.backend("stream-linux").released).toHaveLength(1);
  expect(fixture.backend("renix").closeCalls).toBe(1);
  expect(fixture.backend("stream-linux").closeCalls).toBe(1);

  await fixture.session.close();
  expect(fixture.backend("renix").released).toHaveLength(1);
  expect(fixture.backend("stream-linux").released).toHaveLength(1);
});
