/**
 * JSON 配置文件的结构定义。
 *
 * 只描述“环境/部署相关”的配置；设备 CLI 行为默认值仍在
 * `runtime/config/device-defaults.ts` 中维护。
 */

import type { PortMapping } from "../../domain/topology/model";
import type { StreamPortConfig } from "../../domain/traffic/stream-port";

export interface TopoBackendConfigJson {
  host: string;
  port: string;
  username: string;
  password: string;
}

export interface TopoConfigJson {
  name: string;
  /**
   * 是否启用拓扑后端。
   *
   * 为 false 时 `TestHelper.init()` 不登录拓扑后端，也不创建/删除拓扑，
   * 适用于端口已物理全互联、无需动态建链的环境。
   */
  enabled?: boolean;
  backend?: TopoBackendConfigJson;
}

export interface DutConnectionConfigJson {
  protocol?: "telnet" | "ssh";
  username?: string;
  password?: string;
}

export interface DutConfigJson {
  /** 设备名称，在 list 内唯一；用于 dut.mapping 引用，与 IP 无关 */
  name: string;
  host: string;
  portList: string[];
  portMapping: PortMapping[];
}

export interface DutConfigSectionJson {
  connection?: DutConnectionConfigJson;
  /**
   * 逻辑槽位（A~L）→ 设备名映射，按数组顺序依次对应 A、B、C…
   *
   * 调整 A/B/C/D 分别使用哪台设备时，只需改这里名字的顺序，
   * 无需移动 list 中的设备对象。省略时退回 list 的原始顺序。
   */
  mapping?: string[];
  list: DutConfigJson[];
}

export interface HttpRenixConfigJson {
  /** 服务根地址，例如 http://172.16.9.1:8001 */
  baseUrl: string;
  username: string;
  password: string;
}

/**
 * http-stream-linux HTTP/JSON 后端配置。
 *
 * 对应 docs/references/stream-linux/HTTP-API.md；baseUrl 应包含 `/api/v1` 或 `/v1` 前缀。
 * 超时、调试日志、抓包限制等实现参数由适配器内部维护，不在配置中暴露。
 */
export interface HttpStreamLinuxConfigJson {
  baseUrl: string;
  /** 可选鉴权 token；配置后会以 Bearer 形式发送 */
  token?: string;
}

export interface TrafficBackendsConfigJson {
  httpRenix: HttpRenixConfigJson;
  httpStreamLinux: HttpStreamLinuxConfigJson;
}

export interface TrafficConfigJson {
  backends: TrafficBackendsConfigJson;
  ports: StreamPortConfig[];
}

export interface AppConfigJson {
  topo: TopoConfigJson;
  dut: DutConfigSectionJson;
  traffic: TrafficConfigJson;
}
