/**
 * http-stream-linux HTTP/JSON 契约的最小 DTO 集合。
 *
 * 只声明客户端实际读写到的字段；其余字段保留为索引签名，避免服务端
 * 升级新增字段时频繁改类型。字段含义见 docs/references/stream-linux/HTTP-API.md。
 */

export type HttpStreamLinuxRunState =
  "pending" | "running" | "paused" | "stopped" | "failed";

export interface HttpStreamLinuxSystemInfo {
  name?: string;
  version?: string;
  apiVersion?: string;
  uptimeMs?: number;
  backends?: Array<{
    id?: string;
    kind?: string;
    status?: string;
    version?: string;
  }>;
}

export interface HttpStreamLinuxCapabilities {
  backends?: Array<{
    id?: string;
    features?: string[];
    limits?: Record<string, number>;
  }>;
}

export interface HttpStreamLinuxPort {
  id: string;
  name?: string;
  backend?: string;
  kind?: string;
  adminState?: string;
  operState?: string;
  dataPath?: "open" | "closed" | string;
  link?: boolean;
  mtu?: number;
  speedMbps?: number;
  mac?: string;
}

export interface HttpStreamLinuxFlowTemplate {
  id: string;
  name?: string;
  layers?: unknown[];
  length?: unknown;
  revision?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface HttpStreamLinuxStream {
  id: string;
  name?: string;
  portId?: string;
  templateId?: string;
  rate?: unknown;
  transmit?: unknown;
  revision?: number;
}

export interface HttpStreamLinuxRun {
  id: string;
  name?: string;
  state: HttpStreamLinuxRunState;
  streamIds?: string[];
  durationMs?: number;
  createdAt?: string;
  startedAt?: string;
  stoppedAt?: string;
  txFrames?: number;
  rxFrames?: number;
  error?: unknown;
}

export interface HttpStreamLinuxOperation {
  id: string;
  type?: string;
  state?: string;
  resource?: { type?: string; id?: string };
}

export interface HttpStreamLinuxCapture {
  id: string;
  name?: string;
  portId?: string;
  state?: "idle" | "running" | "completed" | string;
  createdAt?: string;
}

export interface HttpStreamLinuxPage<T> {
  items: T[];
  nextCursor?: string;
}

/** 创建 FlowTemplate 的 layers 元素 */
export interface HttpStreamLinuxLayer {
  protocol: string;
  fields: Record<string, HttpStreamLinuxFieldValue>;
  options?: HttpStreamLinuxHeaderOption[];
}

export type HttpStreamLinuxScalar = string | number;

/** 原始字节值；HTTP API 用 raw/custom 表示 MAC、IPv4 等字节型字段 */
export interface HttpStreamLinuxRawValue {
  raw: string;
}

export type HttpStreamLinuxFieldScalar =
  HttpStreamLinuxScalar | HttpStreamLinuxRawValue;

export interface HttpStreamLinuxModifier {
  mode: "fixed" | "increment" | "decrement" | "random" | "list";
  start?: HttpStreamLinuxFieldScalar;
  step?: number;
  count?: number;
  end?: HttpStreamLinuxFieldScalar;
  list?: HttpStreamLinuxFieldScalar[];
  seed?: number;
}

/** 字段既可以是标量，也可以是带 modifier 的对象 */
export type HttpStreamLinuxFieldValue =
  | HttpStreamLinuxFieldScalar
  | { value?: HttpStreamLinuxFieldScalar; modifier?: HttpStreamLinuxModifier };

export interface HttpStreamLinuxHeaderOption {
  type: number;
  /** 十六进制字符串，不含 type/length */
  data?: string;
}
