import type { FieldType, PacketBuilder } from "../../domain/packet/model";
import type {
  PacketModifierParam,
  PacketTransmitModeParam,
} from "../../domain/packet/types";
import type { StreamPort } from "../../domain/traffic/stream-port";

export interface PacketSendParam {
  port: StreamPort;
  packet: PacketBuilder;
  modifier_param?: PacketModifierParam[];
  transmit_param: PacketTransmitModeParam;
  wait_time?: number;
  /**
   * 是否等待发送结束。默认 STEP/BURST 等待，TIME/CONTINUOUS 不等待。
   * 低速率长 burst 可显式设为 false。
   */
  wait_for_completion?: boolean;
  /** 等待发送结束的超时（毫秒） */
  wait_timeout_ms?: number;
}

export enum CompareType {
  E_GreaterThan,
  E_LessThan,
  E_EqualTo,
  E_Between,
}

export interface NumberCompare {
  type: CompareType;
  count: number;
  /** 仅 E_Between 使用：闭区间下界。 */
  min?: number;
}

export function GreaterThan(cnt: number): NumberCompare {
  return { type: CompareType.E_GreaterThan, count: cnt };
}

export function LessThan(cnt: number): NumberCompare {
  return { type: CompareType.E_LessThan, count: cnt };
}

export function EqualTo(cnt: number): NumberCompare {
  return { type: CompareType.E_EqualTo, count: cnt };
}

/** 闭区间断言：min <= actual <= max。用于“转发量应在 4xxx～5xxx”这类判据。 */
export function Between(min: number, max: number): NumberCompare {
  if (min > max) {
    throw new Error(
      `Between(min, max) 需要 min <= max，实际为 ${min} > ${max}`,
    );
  }
  return { type: CompareType.E_Between, count: max, min };
}

export interface PacketCheckParam {
  port: StreamPort;
  expected_count: NumberCompare | number;
  packet: PacketBuilder;
  /**
   * 可选：把实际匹配到的报文数回传给调用方。
   * 用于“setup 只要求抓到报文，性能阈值由独立断言判定”的场景。
   */
  onCount?: (count: number) => void;
  /**
   * 可选：对这些协议层做“数量严格相等”校验。
   * 默认不校验，仍按有序子序列匹配（实际报文允许有额外层）。
   * 例：[FieldType.VLAN] 表示期望报文和抓包报文的 VLAN 层数必须一致，
   * 期望只写一层 VLAN 时，QinQ 报文不再命中。
   */
  exact_layer_types?: FieldType[];
}
