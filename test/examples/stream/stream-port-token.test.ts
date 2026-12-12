/**
 * StreamPort 令牌本身的行为。
 *
 * 这些用例不依赖设备或测试仪，只验证测试脚本拿到的逻辑端口令牌：
 * 固定为 A ~ J、只暴露 id、不会把 provider/address 泄漏给用例。
 */

import { StreamPort } from "@/utils";
import {
  TRAFFIC_PORT_IDS,
  type TrafficPortId,
} from "@/utils/domain/traffic/stream-port";

jest.setTimeout(1000 * 10);

const PORTS: Record<TrafficPortId, StreamPort> = {
  A: StreamPort.A,
  B: StreamPort.B,
  C: StreamPort.C,
  D: StreamPort.D,
  E: StreamPort.E,
  F: StreamPort.F,
  G: StreamPort.G,
  H: StreamPort.H,
  I: StreamPort.I,
  J: StreamPort.J,
};

test("StreamPort.A ~ J 与 traffic.ports 的十个槽位一一对应", () => {
  expect(TRAFFIC_PORT_IDS).toEqual([
    "A",
    "B",
    "C",
    "D",
    "E",
    "F",
    "G",
    "H",
    "I",
    "J",
  ]);

  for (const id of TRAFFIC_PORT_IDS) {
    const port = PORTS[id];
    expect(port).toBeInstanceOf(StreamPort);
    expect(port.id).toBe(id);
    expect(port.toString()).toBe(`StreamPort.${id}`);
  }
});

test("不同逻辑端口互不相等，同一逻辑端口始终是同一个令牌", () => {
  expect(StreamPort.A).toBe(PORTS.A);
  expect(StreamPort.A).not.toBe(StreamPort.B);
  expect(new Set(TRAFFIC_PORT_IDS.map((id) => PORTS[id])).size).toBe(
    TRAFFIC_PORT_IDS.length,
  );
});

test("StreamPort 只带逻辑 id，不包含 provider / address / topology", () => {
  expect(Object.keys(StreamPort.A).sort()).toEqual(["id"]);
  expect(StreamPort.A).not.toHaveProperty("provider");
  expect(StreamPort.A).not.toHaveProperty("address");
  expect(StreamPort.A).not.toHaveProperty("topology");
});
