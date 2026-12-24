/**
 * 打流/抓包后端服务配置。
 *
 * 由 config/env/default.json + local.json 提供，不再读取环境变量。
 *
 * 全局 `traffic.backends.httpRenix` 是默认信而泰 HTTP 服务端；具体端口可以用
 * `traffic.ports[].httpRenix` 覆盖 baseUrl/账号，从而同时连接多个 HTTP 打流服务。
 * `traffic.backends.httpStreamLinux` 是 stream-linux 的 http-stream-linux HTTP/JSON 控制面。
 */

import { loadConfig } from "./loader";
import { mergeHttpServer } from "./http-server";
import type { HttpServerEndpoint } from "../../domain/traffic/provider";
import type { HttpRenixServerOverride } from "../../domain/traffic/stream-port";

const { traffic } = loadConfig();

/** 全局 HTTP 服务端配置（traffic.backends.httpRenix） */
export function defaultHttpServer(): HttpServerEndpoint {
  return mergeHttpServer(traffic.backends.httpRenix);
}

/** 解析某个端口的有效 HTTP 服务端配置（端口覆盖 > 全局默认） */
export function resolveHttpServer(
  override?: HttpRenixServerOverride,
): HttpServerEndpoint {
  return mergeHttpServer(traffic.backends.httpRenix, override);
}

/**
 * 打流/抓包后端服务（HTTP）的全局默认地址配置。
 *
 * 具体端口应通过 `resolveHttpServer()` 获取有效配置；
 * 这里的静态属性只作为未显式注入 transport 时的兜底。
 */
export class StreamBackendConfig {
  /** 服务根地址，如 http://172.16.9.1:8001 */
  static readonly baseUrl = traffic.backends.httpRenix.baseUrl.replace(
    /\/+$/,
    "",
  );
  static readonly username = traffic.backends.httpRenix.username;
  static readonly password = traffic.backends.httpRenix.password;

  /** 业务接口 baseURL，如 http://172.16.9.1:8001/api/backend_proxy */
  static get baseURL(): string {
    return `${this.baseUrl}/api/backend_proxy`;
  }

  /** 登录接口完整地址，如 http://172.16.9.1:8001/api/auth/login/ */
  static get loginURL(): string {
    return `${this.baseUrl}/api/auth/login/`;
  }
}

/**
 * http-stream-linux HTTP/JSON 控制面配置（对应 docs/references/stream-linux/HTTP-API.md）。
 *
 * 只读取环境相关的 baseUrl / token；超时、调试日志和抓包限制属于适配器
 * 内部参数，定义在 utils/adapters/traffic/http-stream-linux/settings.ts。
 */
export class HttpStreamLinuxConfig {
  /** 例如 http://127.0.0.1:8080/api/v1 */
  static readonly baseUrl = traffic.backends.httpStreamLinux.baseUrl.replace(
    /\/+$/,
    "",
  );

  static readonly token = traffic.backends.httpStreamLinux.token;

  /** 实际发送的 authorization 头；token 已带 Bearer 前缀时保持不变 */
  static get authorization(): string | undefined {
    const token = this.token?.trim();
    if (!token) return undefined;
    return /^(Bearer|Token)\s+/i.test(token) ? token : `Bearer ${token}`;
  }
}
