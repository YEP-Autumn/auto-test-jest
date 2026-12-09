/**
 * DUT 逻辑端口模型。
 *
 * `Port.A ~ Port.F` 是逻辑端口，顺序对应设备配置中的 `portList` /
 * `portMapping` 下标（A=0 ... F=5）。具体端口名、是否可用都在这里统一判断，
 * 避免拓扑解析和 CLI 命令替换各自实现一套越界逻辑。
 */

/** 逻辑端口名，对应 portList / portMapping 的下标 A=0 .. F=5 */
export type PortName = "A" | "B" | "C" | "D" | "E" | "F";

/** 逻辑端口 -> 数组下标 */
export const PORT_INDEX: Record<PortName, number> = {
  A: 0,
  B: 1,
  C: 2,
  D: 3,
  E: 4,
  F: 5,
};

/** 按顺序排列的逻辑端口名，便于遍历/生成错误信息 */
export const PORT_NAMES: readonly PortName[] = ["A", "B", "C", "D", "E", "F"];

/** 环境能力不足（例如脚本需要 PortE，但设备只配置了 4 个端口）。 */
export class PortCapabilityError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PortCapabilityError";
  }
}

/**
 * 一台设备的逻辑端口能力。
 *
 * 只关心“A~F 里哪些存在、真实端口名是什么”，不关心设备型号或端口速率。
 */
export class DevicePorts {
  constructor(private readonly names: readonly string[]) {}

  /** 已配置的端口数量 */
  get count(): number {
    return this.names.length;
  }

  /** 已配置的真实端口名（只读视图） */
  get all(): readonly string[] {
    return this.names;
  }

  /** 逻辑端口对应的真实端口名；不存在时返回 undefined */
  get(port: PortName): string | undefined {
    return this.names[PORT_INDEX[port]];
  }

  /** 逻辑端口是否可用 */
  has(port: PortName): boolean {
    return this.get(port) !== undefined;
  }

  /**
   * 获取真实端口名，不存在时抛出可读错误。
   *
   * `label` 用于错误信息，例如 `DUT A（172.16.9.104）`。
   */
  require(port: PortName, label: string): string {
    const name = this.get(port);
    if (name === undefined) {
      const available =
        this.names.length > 0 ? this.names.join(", ") : "（未配置任何端口）";
      throw new PortCapabilityError(
        `${label} 只有 ${this.names.length} 个端口（${available}），` +
          `无法使用 Port${port}；请检查 config/env/*.json 的 portList / dut.mapping`,
      );
    }
    return name;
  }
}
