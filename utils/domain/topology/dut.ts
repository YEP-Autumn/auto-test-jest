/**
 * DUT 逻辑槽位。
 *
 * A~L 与 `Config.dut_list` 下标一一对应，顺序由 `dut.mapping` 决定。
 */

/** 逻辑设备名，对应 Config.dut_list 的下标 A=0 .. L=11（最多 12 台） */
export type DutName =
  "A" | "B" | "C" | "D" | "E" | "F" | "G" | "H" | "I" | "J" | "K" | "L";

/** DUT 索引，与 Config.dut_list / DutPool 的下标一一对应 */
export enum DutIdx {
  A = 0,
  B = 1,
  C = 2,
  D = 3,
  E = 4,
  F = 5,
  G = 6,
  H = 7,
  I = 8,
  J = 9,
  K = 10,
  L = 11,
}
