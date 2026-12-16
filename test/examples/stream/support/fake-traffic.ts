/**
 * streamPort 示例测试的流量后端替身。
 *
 * 只实现 `TrafficBackend` 契约，不连接测试仪、不读取设备配置；用来验证
 * `StreamPort -> ResolvedPort` 的解析、预约和动作编排。
 */

import type {
  BackendEndpoint,
  CapturedPacket,
  SendOptions,
  TrafficBackend,
  TransmitHandle,
} from "@/utils/contracts/traffic-backend";
import type { PacketSpec } from "@/utils/domain/packet/model";
import type {
  HttpServerEndpoint,
  ProviderId,
} from "@/utils/domain/traffic/provider";
import type { StreamPortConfig } from "@/utils/domain/traffic/stream-port";
import { StreamPortResolver } from "@/utils/runtime/traffic/resolver";
import { BackendRegistry } from "@/utils/runtime/traffic/registry";
import { TrafficSession } from "@/utils/runtime/traffic/session";

/** 全局 HTTP 服务端默认值，模拟 `traffic.backends.httpRenix` */
export const DEFAULT_HTTP: HttpServerEndpoint = {
  baseUrl: "http://172.16.9.1:8001",
  username: "test",
  password: "autotest",
};

export interface SendCall {
  port: BackendEndpoint;
  packet: PacketSpec;
  options?: SendOptions;
}

/** 记录所有调用的内存后端；不产生任何网络行为。 */
export class FakeBackend implements TrafficBackend {
  readonly kind: string;

  initCalls = 0;
  closeCalls = 0;
  reserved: BackendEndpoint[] = [];
  released: BackendEndpoint[] = [];
  stopped: BackendEndpoint[] = [];
  captureStarts: BackendEndpoint[] = [];
  captureStops: BackendEndpoint[] = [];
  readCalls: BackendEndpoint[] = [];
  waitCalls: { port: BackendEndpoint; timeoutMs?: number }[] = [];
  sends: SendCall[] = [];
  captured: CapturedPacket[] = [];
  handleWaits: (number | undefined)[] = [];
  handleStops = 0;

  constructor(kind = "fake") {
    this.kind = kind;
  }

  async init(): Promise<void> {
    this.initCalls += 1;
  }

  async close(): Promise<void> {
    this.closeCalls += 1;
  }

  async reservePort(port: BackendEndpoint): Promise<void> {
    this.reserved.push(port);
  }

  async releasePort(port: BackendEndpoint): Promise<void> {
    this.released.push(port);
  }

  async stopTransmit(port: BackendEndpoint): Promise<void> {
    this.stopped.push(port);
  }

  async startCapture(port: BackendEndpoint): Promise<void> {
    this.captureStarts.push(port);
  }

  async stopCapture(port: BackendEndpoint): Promise<void> {
    this.captureStops.push(port);
  }

  async readCapture(port: BackendEndpoint): Promise<CapturedPacket[]> {
    this.readCalls.push(port);
    return this.captured;
  }

  async sendPacket(
    port: BackendEndpoint,
    packet: PacketSpec,
    options?: SendOptions,
  ): Promise<void> {
    this.sends.push({ port, packet, options });
  }

  async startTransmit(
    port: BackendEndpoint,
    packet: PacketSpec,
    options?: SendOptions,
  ): Promise<TransmitHandle> {
    this.sends.push({ port, packet, options });
    return {
      runId: "0",
      port,
      frames: 1,
      durationMs: 0,
      wait: async (timeoutMs?: number) => {
        this.handleWaits.push(timeoutMs);
      },
      stop: async () => {
        this.handleStops += 1;
      },
      state: async () => "stopped",
    };
  }

  async waitTransmit(port: BackendEndpoint, timeoutMs?: number): Promise<void> {
    this.waitCalls.push({ port, timeoutMs });
  }
}

export interface SessionFixture {
  resolver: StreamPortResolver;
  registry: BackendRegistry;
  session: TrafficSession;
  backend(provider: ProviderId): FakeBackend;
}

/**
 * 构造可注入的 TrafficSession。
 *
 * 每种 provider 使用独立的假后端，便于断言“哪个逻辑端口最终访问了哪个
 * 物理端点”；同一 provider 的多个端口仍共享该后端实例。
 */
export function createSessionFixture(
  slots: readonly StreamPortConfig[],
  http: HttpServerEndpoint = DEFAULT_HTTP,
): SessionFixture {
  const backends: Record<ProviderId, FakeBackend> = {
    renix: new FakeBackend("renix"),
    scapy: new FakeBackend("scapy"),
    "stream-linux": new FakeBackend("stream-linux"),
  };

  const registry = new BackendRegistry({
    factories: {
      renix: () => backends.renix,
      scapy: () => backends.scapy,
      "stream-linux": () => backends["stream-linux"],
    },
  });
  const resolver = new StreamPortResolver(slots, http);

  return {
    resolver,
    registry,
    session: new TrafficSession(resolver, registry),
    backend: (provider) => backends[provider],
  };
}
