/**
 * 逻辑端口解析后的内部结果。
 */

import type { BackendEndpoint } from "./provider";
import type { PortMapping } from "../topology/model";
import type { TrafficPortId } from "./stream-port";

/** 逻辑端口 + 实际后端地址 + 拓扑落点（仅内部使用） */
export interface ResolvedPort {
  id: TrafficPortId;
  endpoint: BackendEndpoint;
  topology: PortMapping;
}

/**
 * 后端资源层面的唯一 key；同一服务端上的同一物理端口共用锁和预留状态。
 *
 * HTTP 端口必须带上服务端地址，否则两台测试仪上的同名端口会被误判为同一个。
 */
export function resolvedPortKey(port: ResolvedPort): string {
  const server = port.endpoint.http
    ? `${port.endpoint.http.host}:${port.endpoint.http.port}`
    : "";
  return `${port.endpoint.provider}:${server}:${port.endpoint.address}`;
}
