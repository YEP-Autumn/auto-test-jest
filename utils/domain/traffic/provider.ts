/**
 * 流量后端的领域词汇。
 *
 * provider 与 endpoint 是端口配置、能力表和适配器契约共同使用的类型，
 * 因此放在 domain 层，而不是某一个适配器目录里。
 */

/** 支持的流量后端；顺序即配置校验时的提示顺序 */
export const PROVIDER_IDS = ["renix", "scapy", "stream-linux"] as const;

/** 后端标识；与配置中的 provider 一一对应 */
export type ProviderId = (typeof PROVIDER_IDS)[number];

/**
 * HTTP 后端实际连接的服务端。
 *
 * 同一个 provider 可以对应多个服务端（例如两台测试仪），因此服务端信息
 * 必须跟着 endpoint 走，而不是只存在全局配置里。
 */
export interface HttpServerEndpoint {
  /** 服务根地址，例如 http://172.16.9.1:8001 */
  baseUrl: string;
  username: string;
  password: string;
}

/** 后端内部的最小端口参数 */
export interface BackendEndpoint {
  provider: ProviderId;
  address: string;
  /** renix / scapy 使用；stream-linux 不填 */
  http?: HttpServerEndpoint;
}
