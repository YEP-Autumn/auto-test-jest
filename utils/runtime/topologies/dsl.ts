/**
 * 拓扑声明式 DSL。
 *
 * 单独拆出，避免修改 link/topo/validateTopo 规则时在大文件中定位；
 * `LinkConstraint` 内置拓扑仍保留在 catalog.ts，保证 F12 直接跳到定义。
 */
import { Endpoint, resolveEndpoint } from "./endpoints";
import {
  Link,
  REVERSE_STREAM_ID_BASE,
  TopoLinks,
} from "../../domain/topology/model";

/** 一条链路的声明（尚未解析为真实端口） */
export interface LinkSpec {
  from: Endpoint;
  to: Endpoint;
  vlan?: number;
}

/** 声明一条链路：from -> to */
export function link(
  from: Endpoint,
  to: Endpoint,
  options: { vlan?: number } = {},
): LinkSpec {
  return { from, to, ...options };
}

/** 把若干链路组装成一个拓扑，stream_id 由下标自动生成（1 起） */
export function topo(...specs: LinkSpec[]): TopoLinks {
  // 记录声明中出现的逻辑 DUT，供 TestHelper 只连接实际参与拓扑的设备。
  const dutNames = new Set<string>();
  for (const spec of specs) {
    if (spec.from.kind === "dut") dutNames.add(spec.from.dut);
    if (spec.to.kind === "dut") dutNames.add(spec.to.dut);
  }

  return {
    dutNames: [...dutNames],
    links: specs.map((spec, index): Link => {
      const item: Link = {
        stream_id: index + 1,
        in_port: resolveEndpoint(spec.from),
        out_port: resolveEndpoint(spec.to),
      };
      if (spec.vlan !== undefined) {
        item.vlan = spec.vlan;
      }
      return item;
    }),
  };
}

/**
 * 校验一个拓扑是否自洽，返回错误信息列表（空数组表示合法）。
 *
 * 检查项：
 *   - stream_id 唯一
 *   - stream_id 小于反向链路偏移量（否则正反向 id 冲突）
 *   - 同一物理端口不被重复占用
 */
export function validateTopo(topology: TopoLinks): string[] {
  const errors: string[] = [];
  const seenStreamIds = new Set<number>();
  const usedPorts = new Map<string, number>();

  for (const item of topology.links) {
    if (seenStreamIds.has(item.stream_id)) {
      errors.push(`stream_id 重复: ${item.stream_id}`);
    }
    if (item.stream_id >= REVERSE_STREAM_ID_BASE) {
      errors.push(
        `stream_id ${item.stream_id} 超过反向链路偏移上限 ${REVERSE_STREAM_ID_BASE}`,
      );
    }
    seenStreamIds.add(item.stream_id);

    for (const port of [item.in_port, item.out_port]) {
      const key = `${port.device}:${port.if_index}`;
      if (usedPorts.has(key)) {
        errors.push(
          `端口被重复占用: ${key}（stream_id ${usedPorts.get(key)} 与 ${item.stream_id}）`,
        );
      }
      usedPorts.set(key, item.stream_id);
    }
  }

  return errors;
}
