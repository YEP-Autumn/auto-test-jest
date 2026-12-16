/**
 * 测试动作统一出口。
 *
 * 按职责拆分为 common/types/dut/traffic 四个内部模块，本文件只负责 re-export，
 * 保持既有的 `@/utils` 与相对导入路径不变。
 */
/**
 * 发送相关类型已下沉到 domain/packet/types；这里原样 re-export，
 * 让测试动作和 `@/utils` 门面继续从同一处取得枚举与参数类型。
 */
export {
  ModifierField,
  TransmitMode,
  BurstGapUnit,
  BurstRateUnit,
  ModifierMode,
} from "../../domain/packet/types";
export type {
  PacketModifierParam,
  TransmitBurstParam,
  TransmitStepParam,
  TransmitContinuousParam,
  TransmitTimeParam,
  PacketTransmitModeParam,
} from "../../domain/packet/types";

export * from "./common";
export * from "./types";
export * from "./dut";
export * from "./traffic";
