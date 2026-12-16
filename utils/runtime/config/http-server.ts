/**
 * HTTP 服务端配置的合并与地址计算。
 *
 * 端口级 `traffic.ports[].httpRenix` 只覆盖显式写出的字段，其余字段回退到
 * 全局 `traffic.backends.httpRenix`。这里只做纯数据合并，不读取配置文件。
 */

import type { HttpServerEndpoint } from "../../domain/traffic/provider";
import type { HttpRenixServerOverride } from "../../domain/traffic/stream-port";

/**
 * 合并全局 HTTP 配置与端口级覆盖。
 *
 * 全局 `traffic.backends.httpRenix.baseUrl` 仍然是必填项；端口级只用于指向另一个服务端。
 */
export function mergeHttpServer(
  base: HttpServerEndpoint,
  override?: HttpRenixServerOverride,
): HttpServerEndpoint {
  return {
    baseUrl: normalizeHttpBaseUrl(override?.baseUrl ?? base.baseUrl),
    username: override?.username ?? base.username,
    password: override?.password ?? base.password,
  };
}

/** 由服务端配置生成 HTTP 登录/业务接口地址 */
export function httpServerURLs(server: HttpServerEndpoint): {
  baseURL: string;
  loginURL: string;
} {
  const baseUrl = normalizeHttpBaseUrl(server.baseUrl);
  return {
    baseURL: `${baseUrl}/api/backend_proxy`,
    loginURL: `${baseUrl}/api/auth/login/`,
  };
}

function normalizeHttpBaseUrl(value: string): string {
  return value.replace(/\/+$/, "");
}
