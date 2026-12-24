/**
 * StreamPortResolver：逻辑端口 -> 端点/拓扑的映射。
 *
 * 重点覆盖“数组下标即 A/B/C”的约定、端口级 HTTP 覆盖、拓扑解析和
 * 未配置端口时的 fail-fast 行为；全部使用内存配置，不连接测试仪。
 */

import { StreamPort } from "@/utils";
import type { StreamPortConfig } from "@/utils/domain/traffic/stream-port";
import { resolvedPortKey } from "@/utils/domain/traffic/resolved-port";
import { StreamPortResolver } from "@/utils/runtime/traffic/resolver";
import { DEFAULT_HTTP } from "./support/fake-traffic";

jest.setTimeout(1000 * 10);

const slots: StreamPortConfig[] = [
  {
    provider: "renix",
    address: "//172.16.254.11/5/1",
    topology: { device: "172.16.9.105", if_index: 47 },
  },
  {
    provider: "scapy",
    address: "\\Device\\NPF_{TEST}",
    httpRenix: { baseUrl: "http://192.168.2.98:8000" },
    topology: { device: "172.16.9.110", if_index: 23 },
  },
  {
    provider: "stream-linux",
    address: "eth1",
    topology: { device: "172.16.9.110", if_index: 305 },
  },
];

test("按 traffic.ports 的数组下标把 A/B/C 解析到对应配置项", () => {
  const resolver = new StreamPortResolver(slots, DEFAULT_HTTP);

  expect(resolver.resolve(StreamPort.A)).toEqual({
    id: "A",
    endpoint: {
      provider: "renix",
      address: "//172.16.254.11/5/1",
      http: DEFAULT_HTTP,
    },
    topology: { device: "172.16.9.105", if_index: 47 },
  });

  expect(resolver.resolve(StreamPort.B)).toEqual({
    id: "B",
    endpoint: {
      provider: "scapy",
      address: "\\Device\\NPF_{TEST}",
      // 只覆盖 baseUrl，username/password 回退到全局 traffic.backends.httpRenix
      http: {
        baseUrl: "http://192.168.2.98:8000",
        username: DEFAULT_HTTP.username,
        password: DEFAULT_HTTP.password,
      },
    },
    topology: { device: "172.16.9.110", if_index: 23 },
  });

  expect(resolver.resolve(StreamPort.C)).toEqual({
    id: "C",
    endpoint: {
      provider: "stream-linux",
      address: "eth1",
      // stream-linux 走 http-stream-linux，不带 http-renix 服务端
    },
    topology: { device: "172.16.9.110", if_index: 305 },
  });
});

test("调整配置数组顺序即可改变逻辑端口映射，测试脚本无需修改", () => {
  const reversed = new StreamPortResolver([...slots].reverse(), DEFAULT_HTTP);

  expect(reversed.resolve(StreamPort.A).endpoint.provider).toBe("stream-linux");
  expect(reversed.resolve(StreamPort.A).topology).toEqual({
    device: "172.16.9.110",
    if_index: 305,
  });
  expect(reversed.resolve(StreamPort.C).endpoint.provider).toBe("renix");
});

test("resolveTopology 同时支持 StreamPort 和 TrafficPortId", () => {
  const resolver = new StreamPortResolver(slots, DEFAULT_HTTP);

  expect(resolver.resolveTopology(StreamPort.B)).toEqual({
    device: "172.16.9.110",
    if_index: 23,
  });
  expect(resolver.resolveTopology("C")).toEqual({
    device: "172.16.9.110",
    if_index: 305,
  });
});

test("未配置的逻辑端口在解析时直接报错，并提示缺少的槽位", () => {
  const resolver = new StreamPortResolver(slots.slice(0, 2), DEFAULT_HTTP);

  expect(() => resolver.resolveTopology(StreamPort.C)).toThrow(
    "StreamPort.C 未配置：streamPorts 只有 2 项",
  );
  expect(() => resolver.resolve(StreamPort.D)).toThrow(
    "StreamPort.D 未配置：streamPorts 只有 2 项",
  );
});

test("HTTP 端口缺少全局 traffic.backends.httpRenix 时解析失败，stream-linux 不受影响", () => {
  const resolver = new StreamPortResolver(slots);

  expect(() => resolver.resolve(StreamPort.A)).toThrow(
    "StreamPortResolver 缺少全局 HTTP 配置；请通过构造参数注入 traffic.backends.httpRenix",
  );
  expect(resolver.resolve(StreamPort.C).endpoint).toEqual({
    provider: "stream-linux",
    address: "eth1",
  });
});

test("resolvedPortKey 对 HTTP 端口带上服务端，避免同名端口被误合并", () => {
  const a = new StreamPortResolver(slots, DEFAULT_HTTP).resolve(StreamPort.A);
  const b = new StreamPortResolver(slots, {
    ...DEFAULT_HTTP,
    baseUrl: "http://172.16.9.2:8001",
  }).resolve(StreamPort.B);
  const c = new StreamPortResolver(slots, DEFAULT_HTTP).resolve(StreamPort.C);

  expect(resolvedPortKey(a)).toBe(
    "renix:http://172.16.9.1:8001://172.16.254.11/5/1",
  );
  expect(resolvedPortKey(b)).toBe(
    "scapy:http://192.168.2.98:8000:\\Device\\NPF_{TEST}",
  );
  expect(resolvedPortKey(c)).toBe("stream-linux::eth1");
});
