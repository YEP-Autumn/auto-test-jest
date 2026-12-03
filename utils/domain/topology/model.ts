/**
 * 拓扑（topology）相关的共享类型。
 *
 * 这些类型被 link-constraint / topologies / topo-backend-api / test-helper 共同引用，
 * 单独抽出以避免各处内联重复定义。
 */

/** 一个物理端口：所在设备 + 端口索引 */
export interface PortMapping {
  device: string;
  if_index: number;
}

/** 一条单向链路 */
export interface Link {
  stream_id: number;
  vlan?: number;
  in_port: PortMapping;
  out_port: PortMapping;
}

/** 一组链路，即一个拓扑 */
export interface TopoLinks {
  links: Link[];
  /**
   * 拓扑声明中涉及到的逻辑 DUT 名（如 `["A", "B"]`）。
   *
   * `topo()` 会自动填充，用于 `TestHelper.init()` 只连接真正参与拓扑的设备；
   * 手工构造 `TopoLinks` 时可以不填，此时连接时机退化为「首次使用时按需连接」。
   */
  dutNames?: string[];
}

/**
 * 反向链路 stream_id 的偏移量。
 *
 * 每条链路会对应一条反向链路，其 id 为 `REVERSE_STREAM_ID_BASE + stream_id`。
 * 因此正向 stream_id 必须小于该值，否则正反向 id 会冲突。
 * `validateTopo` 会对此做校验。
 */
export const REVERSE_STREAM_ID_BASE = 1 << 12; // 4096
