/**
 * 后端起注册表 / 工厂。
 *
 * 按“实际服务端”惰性创建并初始化适配器：
 * - renix / scapy 按 baseUrl 区分，同一服务端共用 transport，只登录一次；
 * - stream-linux 使用 http-stream-linux HTTP/JSON 控制面，按 baseUrl 区分。
 *
 * 组合根可以注入自定义 factory（测试替身）。
 */

import type {
  BackendEndpoint,
  HttpServerEndpoint,
  ProviderId,
  TrafficBackend,
} from "../../contracts/traffic-backend";
import { RenixHttpBackend } from "../../adapters/traffic/http-renix/renix";
import { HttpStreamLinuxBackend } from "../../adapters/traffic/http-stream-linux/backend";
import { HttpTrafficTransport } from "../../adapters/traffic/http-renix/transport";
import { HttpStreamLinuxConfig } from "../config/backends";
import { createHttpStreamLinuxSettings } from "../../adapters/traffic/http-stream-linux/settings";
import { httpServerURLs } from "../config/http-server";

export type BackendFactory = () => TrafficBackend;

export interface BackendRegistryOptions {
  factories?: Partial<Record<ProviderId, BackendFactory>>;
  /** renix / scapy 共用；按实际服务端创建，默认使用全局配置 */
  httpFactory?: (server: HttpServerEndpoint) => TrafficBackend;
  /** stream-linux http-stream-linux 工厂；默认使用全局配置 */
  httpStreamLinuxFactory?: () => TrafficBackend;
}

/** 后端实例的唯一 key：HTTP 按服务端，http-stream-linux 按 baseUrl */
function backendKey(endpoint: BackendEndpoint, custom: boolean): string {
  if (custom) return `custom:${endpoint.provider}`;
  if (endpoint.provider === "stream-linux") {
    return `http-stream-linux:${HttpStreamLinuxConfig.baseUrl}`;
  }
  const server = endpoint.http;
  if (!server) {
    throw new Error(
      `HTTP 端口缺少服务端配置：${endpoint.provider} ${endpoint.address}`,
    );
  }
  return `http:${server.baseUrl}`;
}

export class BackendRegistry {
  private readonly backends = new Map<string, TrafficBackend>();
  private readonly pending = new Map<string, Promise<TrafficBackend>>();
  private readonly factories: Partial<Record<ProviderId, BackendFactory>>;
  private readonly httpFactory: (server: HttpServerEndpoint) => TrafficBackend;
  private readonly httpStreamLinuxFactory: () => TrafficBackend;

  constructor(options: BackendRegistryOptions = {}) {
    this.factories = options.factories ?? {};
    this.httpFactory =
      options.httpFactory ??
      ((server) => {
        const urls = httpServerURLs(server);
        return new RenixHttpBackend(
          new HttpTrafficTransport({
            baseURL: urls.baseURL,
            loginURL: urls.loginURL,
            username: server.username,
            password: server.password,
          }),
        );
      });
    this.httpStreamLinuxFactory =
      options.httpStreamLinuxFactory ??
      (() =>
        new HttpStreamLinuxBackend(
          createHttpStreamLinuxSettings(HttpStreamLinuxConfig),
        ));
  }

  async get(endpoint: BackendEndpoint): Promise<TrafficBackend> {
    const key = this.keyFor(endpoint);
    const existing = this.backends.get(key);
    if (existing) return existing;

    const pending = this.pending.get(key);
    if (pending) return pending;

    const promise = (async () => {
      const backend = this.create(endpoint);
      await backend.init();
      this.backends.set(key, backend);
      return backend;
    })();

    this.pending.set(key, promise);
    try {
      return await promise;
    } finally {
      this.pending.delete(key);
    }
  }

  /** 已初始化的后端；不会触发建连 */
  getExisting(endpoint: BackendEndpoint): TrafficBackend | undefined {
    return this.backends.get(this.keyFor(endpoint));
  }

  async close(): Promise<void> {
    const errors: string[] = [];
    for (const backend of this.backends.values()) {
      try {
        await backend.close();
      } catch (err) {
        errors.push(String(err));
      }
    }
    this.backends.clear();
    this.pending.clear();
    if (errors.length > 0) {
      throw new Error(`关闭流量后端失败：${errors.join("; ")}`);
    }
  }

  private keyFor(endpoint: BackendEndpoint): string {
    return backendKey(
      endpoint,
      this.factories[endpoint.provider] !== undefined,
    );
  }

  private create(endpoint: BackendEndpoint): TrafficBackend {
    const custom = this.factories[endpoint.provider];
    if (custom) return custom();
    switch (endpoint.provider) {
      case "renix":
      case "scapy": {
        const server = endpoint.http;
        if (!server) {
          throw new Error(
            `HTTP 端口缺少服务端配置：${endpoint.provider} ${endpoint.address}`,
          );
        }
        return this.httpFactory(server);
      }
      case "stream-linux":
        return this.httpStreamLinuxFactory();
      default:
        throw new Error(`未知的流量后端：${String(endpoint.provider)}`);
    }
  }
}
