/**
 * 逻辑端口解析器。
 *
 * 输入是 `traffic.ports` 对应的 `streamPorts`（顺序即 A/B/C...）。
 * 不读取全局配置或环境变量，便于测试时注入。
 */

import type {
  StreamPort,
  StreamPortConfig,
  TrafficPortId,
} from "../../domain/traffic/stream-port";
import { TRAFFIC_PORT_IDS } from "../../domain/traffic/stream-port";
import type { ResolvedPort } from "../../domain/traffic/resolved-port";
import type { HttpServerEndpoint } from "../../domain/traffic/provider";
import { mergeHttpServer } from "../config/http-server";

function portIndex(id: TrafficPortId): number {
  const index = TRAFFIC_PORT_IDS.indexOf(id);
  if (index < 0) throw new Error(`未知的逻辑端口：${id}`);
  return index;
}

export class StreamPortResolver {
  private readonly slots: readonly StreamPortConfig[];

  constructor(
    slots: readonly StreamPortConfig[],
    /** 全局 HTTP 服务端默认配置；端口级 http 覆盖未写的字段 */
    private readonly defaultHttp?: HttpServerEndpoint,
  ) {
    this.slots = slots;
  }

  /** 解析逻辑端口 -> 内部端点 */
  resolve(port: StreamPort): ResolvedPort {
    const slot = this.slotById(port.id);
    const endpoint = {
      provider: slot.provider,
      address: slot.address,
    };

    return {
      id: port.id,
      endpoint:
        slot.provider === "stream-linux"
          ? endpoint
          : {
              ...endpoint,
              http: mergeHttpServer(this.requireDefaultHttp(), slot.httpRenix),
            },
      topology: slot.topology,
    };
  }

  /** 只解析拓扑落点，不依赖 provider/address */
  resolveTopology(port: StreamPort | TrafficPortId): ResolvedPort["topology"] {
    const id = typeof port === "string" ? port : port.id;
    return this.slotById(id).topology;
  }

  private requireDefaultHttp(): HttpServerEndpoint {
    if (!this.defaultHttp) {
      throw new Error(
        "StreamPortResolver 缺少全局 HTTP 配置；请通过构造参数注入 traffic.backends.httpRenix",
      );
    }
    return this.defaultHttp;
  }

  private slotById(id: TrafficPortId): StreamPortConfig {
    const index = portIndex(id);
    const slot = this.slots[index];
    if (!slot) {
      throw new Error(
        `StreamPort.${id} 未配置：streamPorts 只有 ${this.slots.length} 项`,
      );
    }
    return slot;
  }
}
