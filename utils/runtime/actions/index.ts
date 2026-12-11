import {
  sleep,
  STR_DEBUG_INFO,
  STR_FAILED,
  STR_SUCCESS,
  isPacketCheckDebug,
} from "../../shared/base";
import type { PortName } from "../../domain/topology/ports";
import { formatPktList } from "../../domain/packet/format";
import {
  matchARP,
  matchControlWord,
  matchDot3,
  matchEthernetII,
  matchICMP,
  matchIPv4,
  matchIPv6,
  matchLLC,
  matchMPLS,
  matchRaw,
  matchSNAP,
  matchSNMP,
  matchTCP,
  matchUDP,
  matchVLAN,
} from "../../domain/packet/match";
import type { TrafficSession } from "../traffic/session";
import {
  TransmitMode as TransmitModeValue,
  type PacketModifierParam,
  type PacketTransmitModeParam,
} from "../../domain/packet/types";
import { FieldType, PacketBuilder } from "../../domain/packet";
import type { StreamPort } from "../../domain/traffic/stream-port";
import { Dut } from "../../adapters/device/dut";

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

export interface Actuator {
  start(any?: any): any;
}

export class ExecConfig implements Actuator {
  private conn: Dut;
  private config: string[];
  constructor(conn: Dut, config: string[]) {
    this.conn = conn;
    this.config = config;
  }
  async start(): Promise<boolean> {
    try {
      for (let i = 0; i < this.config.length; i++) {
        await this.conn.exec(this.config[i]);
      }
    } catch (e) {
      console.error("\x1b[31m" + e);
      await this.conn.safeExec("end");
      return false;
    }
    return true;
  }
}

export class CleanConfig implements Actuator {
  private conn: Dut;
  private config: string[];
  private ignoreError: boolean;
  constructor(conn: Dut, config: string[], ignoreError: boolean = false) {
    this.conn = conn;
    this.config = config;
    this.ignoreError = ignoreError;
  }
  async start(): Promise<boolean> {
    let result = true;
    for (let i = 0; i < this.config.length; i++) {
      try {
        await this.conn.exec(this.config[i]);
      } catch (error) {
        const message = String(error);
        /**
         * ignoreError 用于兜底清理：配置可能因前置条件不满足而未生效，
         * 此时清理命令报错不应影响用例结果。
         */
        if (this.ignoreError) {
          console.warn(
            `[CleanConfig] 忽略清理错误：${this.config[i]} -> ${message}`,
          );
          continue;
        }
        /**
         * 清理阶段对“本来就没有配置”的 `no ...` 做容错：
         * 设备返回 not configured / not found 时说明目标状态已满足，
         * 不应把整条用例判失败；其它错误仍然失败，避免掩盖真实残留。
         */
        if (
          /not configured|not found|does not exist|no such|不存在|未配置|未找到/i.test(
            message,
          )
        ) {
          console.warn(`[CleanConfig] 忽略“目标未配置”错误：${this.config[i]}`);
          continue;
        }
        console.error(error);
        result = false;
      }
    }
    return result;
  }
}

export class ExecRetMatch implements Actuator {
  private conn: Dut;
  private config: string;
  private expects: RegExp[];
  private notMatch: boolean;

  /**
   * @param expect 期望的正则列表：命令只执行一次，输出对每条期望做 AND 校验。
   *               归一化（string / 单条 / 数组 -> RegExp[]）由 TestHelper 完成。
   */
  constructor(conn: Dut, config: string, expect: RegExp[], notMatch: boolean) {
    this.conn = conn;
    this.config = config;
    this.expects = expect;
    this.notMatch = notMatch;
  }

  async start(): Promise<boolean> {
    const result = await this.conn.safeExec(this.config);

    const failed = this.expects.filter((expect) => {
      /** 重置 lastIndex，避免带 /g、/y 标志的正则在多次 test 时状态残留 */
      expect.lastIndex = 0;
      const hit = expect.test(result);
      return this.notMatch ? hit : !hit;
    });

    const success = failed.length === 0;

    if (!success) {
      const detail = this.expects
        .map(
          (expect) =>
            `    ${failed.includes(expect) ? "[FAIL]" : "[ OK ]"} ${
              this.notMatch ? "must not match" : "must match"
            }: ${expect}`,
        )
        .join("\n");
      console.error(
        `ExecRetMatch failed:\n  Command: ${this.config}\n  IsNotMatch: ${this.notMatch}\n  Expect:\n${detail}\n  Output: ${result}`,
      );
    }

    return success;
  }
}

export class ReadyCheck implements Actuator {
  private conn: Dut;
  private config: string;
  private expect: RegExp;
  private timeout: number;
  private notMatch: boolean;

  constructor(
    conn: Dut,
    config: string,
    expect: RegExp,
    timeout: number,
    notMatch: boolean,
  ) {
    this.conn = conn;
    this.config = config;
    this.expect = expect;
    this.timeout = timeout;
    this.notMatch = notMatch;
  }

  async start(): Promise<boolean> {
    try {
      let retry_cnt = 0;
      let startTime = Date.now();
      while (Date.now() - startTime < this.timeout) {
        let result = await this.conn.safeExec(this.config);
        if (this.notMatch) {
          if (!this.expect.exec(result)) {
            return true;
          }
        } else {
          if (!!this.expect.exec(result)) {
            return true;
          }
        }

        console.log(
          `\nWaiting for condition: ${this.expect} retry cnt: ${++retry_cnt}...`,
        );

        await sleep(2000);
      }
    } catch (error) {
      console.error("Error: ", error);
      return false;
    }
    console.error("ReadyCheck Waiting timeout.");
    return false;
  }
}

export class StartCapture implements Actuator {
  private stream_port: StreamPort;
  constructor(stream_port: StreamPort) {
    this.stream_port = stream_port;
  }
  async start(session: TrafficSession): Promise<boolean> {
    try {
      await session.startCapture(this.stream_port);
    } catch (error) {
      console.error("Error: ", error);
      return false;
    }
    return true;
  }
}

export class PacketSender implements Actuator {
  private param: PacketSendParam;

  constructor(param: PacketSendParam) {
    this.param = param;
  }

  async start(session: TrafficSession): Promise<boolean> {
    try {
      if (this.param.wait_time == null) {
        this.param.wait_time = 1000 * 2;
      }
      await sleep(this.param.wait_time);
      const mode = this.param.transmit_param.mode;
      const waitForCompletion =
        this.param.wait_for_completion ?? mode !== TransmitModeValue.CONTINUOUS;

      const handle = await session.startTransmit(
        this.param.port,
        this.param.packet.toSpec(),
        {
          modifiers: this.param.modifier_param,
          transmit: this.param.transmit_param,
        },
      );
      if (waitForCompletion) {
        await handle?.wait(this.param.wait_timeout_ms);
      }
    } catch (error) {
      console.error("PacketSender Error:", error);
      return false;
    }

    await sleep(3000);

    return true;
  }
}

export class StopStream implements Actuator {
  private stream_port: StreamPort;
  constructor(stream_port: StreamPort) {
    this.stream_port = stream_port;
  }
  async start(session: TrafficSession): Promise<boolean> {
    try {
      await session.stopTransmit(this.stream_port);
    } catch (error) {
      console.error("Error: ", error);
      return false;
    }
    return true;
  }
}

export class PacketChecker implements Actuator {
  private param: PacketCheckParam;

  constructor(param: PacketCheckParam) {
    this.param = param;
  }

  /**
   * 检查数量是否满足期望条件
   * @param actual 实际数量
   * @param expected 期望条件（NumberCompare 或 number）
   * @returns 是否满足条件
   */
  private checkCount(
    actual: number,
    expected: NumberCompare | number,
  ): boolean {
    if (typeof expected === "number") {
      return actual === expected;
    }

    // NumberCompare 类型
    switch (expected.type) {
      case CompareType.E_GreaterThan:
        return actual > expected.count;
      case CompareType.E_LessThan:
        return actual < expected.count;
      case CompareType.E_EqualTo:
        return actual === expected.count;
      case CompareType.E_Between:
        return (
          expected.min !== undefined &&
          actual >= expected.min &&
          actual <= expected.count
        );
      default:
        return false;
    }
  }

  /**
   * 检查两个字段是否匹配
   * @param expected 期望的字段（来自 PacketBuilder）
   * @param actual 实际捕获的字段
   * @returns 是否匹配
   */
  private fieldsMatch(expected: any, actual: any): boolean {
    if (!expected || !actual) return false;
    if (expected.type !== actual.type) return false;

    const field = expected.field;
    const actualField = actual.field;

    if (!field || !actualField) return false;

    // 根据字段类型比较具体内容
    switch (expected.type) {
      case 1: // EthernetII
        return matchEthernetII(field, actualField);

      case 2: // VLAN
        return matchVLAN(field, actualField);

      case 3: // IPv4
        return matchIPv4(field, actualField);

      case 4: // IPv6
        return matchIPv6(field, actualField);

      case 5: // TCP
        return matchTCP(field, actualField);

      case 6: // UDP
        return matchUDP(field, actualField);

      case 7: // ICMP
        return matchICMP(field, actualField);

      case 8: // ARP
        return matchARP(field, actualField);

      case 9: // Raw
        return matchRaw(field, actualField);

      case 10: // Dot3
        return matchDot3(field, actualField);

      case 11: // LLC
        return matchLLC(field, actualField);

      case 12: // SNMP
        return matchSNMP(field, actualField);

      case 13: // MPLS
        return matchMPLS(field, actualField);

      case 14: // ControlWord
        return matchControlWord(field, actualField);

      case 15: // SNAP
        return matchSNAP(field, actualField);

      default:
        return false;
    }
  }

  /**
   * 检查期望的字段列表是否按顺序存在于实际字段列表中
   * @param expectedFields 期望的字段列表
   * @param actualFields 实际字段列表
   * @returns 是否匹配
   */
  private fieldListMatches(
    expectedFields: any[],
    actualFields: any[],
  ): boolean {
    if (!expectedFields || expectedFields.length === 0) return true;
    if (!actualFields || actualFields.length === 0) return false;

    let expectedIndex = 0;
    let actualIndex = 0;

    // 遍历实际字段列表，按顺序查找期望字段
    while (
      expectedIndex < expectedFields.length &&
      actualIndex < actualFields.length
    ) {
      if (
        this.fieldsMatch(
          expectedFields[expectedIndex],
          actualFields[actualIndex],
        )
      ) {
        expectedIndex++; // 找到匹配，移动到下一个期望字段
      }
      actualIndex++; // 总是移动实际字段索引
    }

    // 如果所有期望字段都找到了，返回 true
    if (expectedIndex === expectedFields.length) {
      if (isPacketCheckDebug()) {
        console.log("one packet check pass.");
      }
      return true;
    }

    console.log("报文字段不匹配.");
    return false;
  }

  /**
   * 校验指定协议层的数量是否与期望报文一致。
   * 未配置 exact_layer_types 时恒为 true，保持原有的子序列匹配语义。
   *
   * 用于区分“只有一层 VLAN”和 QinQ：默认子序列匹配会忽略多余的 VLAN 层，
   * 配置 [FieldType.VLAN] 后，期望报文写几层 VLAN，实际报文就必须有几层。
   */
  private layerCountsMatch(
    expectedFields: any[],
    actualFields: any[],
  ): boolean {
    if (!this.param.exact_layer_types?.length) return true;

    for (const type of this.param.exact_layer_types) {
      const expectedCount = expectedFields.filter(
        (l) => l.type === type,
      ).length;
      const actualCount = actualFields.filter((l) => l.type === type).length;
      if (expectedCount !== actualCount) {
        console.log(
          `[mismatch] layer count ${FieldType[type]}: expected=${expectedCount}, actual=${actualCount}`,
        );
        return false;
      }
    }
    return true;
  }

  async start(session: TrafficSession): Promise<boolean> {
    let result;
    const captureStarted = session.wasCaptureStarted(this.param.port);

    try {
      await session.stopCapture(this.param.port);
      result = await session.readCapture(this.param.port);
    } catch (error) {
      console.error("PacketChecker Error:", error);
      return false;
    }

    if (!result || !Array.isArray(result)) {
      console.error("❌ No packets captured, result: ", result);
      return false;
    }

    /**
     * 未调用 startCapture 时 readCapture 可能返回空数组；此时 expected_count=0
     * 会因 matchCount=0 而“通过”，无法区分“报文被丢弃”和“根本没抓包”。
     * 这里显式判失败，避免发送/端口/抓包异常被误判为通过。
     */
    if (result.length === 0 && !captureStarted) {
      console.error(
        "❌ Capture was not started for this port; expected_count=0 cannot prove packets were dropped.",
      );
      return false;
    }

    if (isPacketCheckDebug()) {
      console.log(`📦 Captured ${result.length} packet(s)`);
      console.log(formatPktList(result.map((p) => ({ field_list: p.layers }))));
    }

    // 获取期望的字段列表
    const expectedFields = this.param.packet.getFields();

    // 遍历捕获的包，检查是否有匹配的
    let matchCount = 0;
    for (let i = 0; i < result.length; i++) {
      const packet = result[i];
      if (
        packet.layers &&
        this.layerCountsMatch(expectedFields, packet.layers) &&
        this.fieldListMatches(expectedFields, packet.layers)
      ) {
        matchCount++;
        if (isPacketCheckDebug()) {
          console.log(
            STR_DEBUG_INFO,
            `✅ Packet ${i + 1} matches expected pattern`,
          );
        }
      }
    }

    // 先把实际匹配数回传给调用方，再做阈值判定
    this.param.onCount?.(matchCount);

    // 判断匹配数量是否满足预期
    const expectedCountStr =
      typeof this.param.expected_count === "number"
        ? `${this.param.expected_count}`
        : this.param.expected_count.type === CompareType.E_Between
          ? `Between ${this.param.expected_count.min} and ${this.param.expected_count.count}`
          : `${CompareType[this.param.expected_count.type].replace("E_", "")} ${
              this.param.expected_count.count
            }`;

    if (this.checkCount(matchCount, this.param.expected_count)) {
      console.log(
        STR_SUCCESS,
        `✅ Found ${matchCount} matching packet(s) (expected: ${expectedCountStr})`,
      );
      return true;
    } else {
      console.error(
        STR_FAILED,
        `❌ Only found ${matchCount} matching packet(s), expected ${expectedCountStr}`,
      );
      return false;
    }
  }
}

export class Sleep implements Actuator {
  private milliseconds: number;
  constructor(milliseconds: number) {
    this.milliseconds = milliseconds;
  }
  async start(): Promise<boolean> {
    await sleep(this.milliseconds);
    return true;
  }
}

/** 命令模板中的端口占位符，例如 `<PortA>` */
const PORT_PLACEHOLDER = /<Port([A-F])>/g;

export function replaceCmdTemplate(configs: string, dut: Dut): string {
  return configs.replace(PORT_PLACEHOLDER, (_, name) =>
    dut.ports.require(name as PortName, `DUT（${dut.getHost()}）`),
  );
}

export function replaceCmdTemplates(configs: string[], dut: Dut): string[] {
  for (let i = 0; i < configs.length; i++) {
    configs[i] = replaceCmdTemplate(configs[i], dut);
  }

  return configs;
}

/**
 * 将期望值统一转换为 RegExp，并完成端口模板替换，明确“文本 vs 正则”语义：
 * - 传入 RegExp：按正则语义匹配（保留 flags）
 * - 传入 string：按纯文本语义匹配（自动转义元字符）
 */
export function toRegExp(expect: string | RegExp, dut: Dut): RegExp {
  if (expect instanceof RegExp) {
    return new RegExp(replaceCmdTemplate(expect.source, dut), expect.flags);
  }
  const escaped = replaceCmdTemplate(expect, dut).replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&",
  );
  return new RegExp(escaped);
}

export class DutHandle {
  private conn: Dut;

  constructor(conn: Dut) {
    this.conn = conn;
  }

  async exec(command: string): Promise<string> {
    const cmd = replaceCmdTemplate(command, this.conn);
    return await this.conn.exec(cmd);
  }

  async safeExec(command: string): Promise<string> {
    const cmd = replaceCmdTemplate(command, this.conn);
    return await this.conn.safeExec(cmd);
  }

  /** Execute and return RegExp match result (with named groups if provided) */
  async match(
    command: string,
    expect: RegExp,
  ): Promise<RegExpExecArray | null> {
    const result = await this.safeExec(command);
    return expect.exec(result);
  }
}

/**
 * Actuator to run a user-provided callback with a safe DutHandle.
 * The callback returns boolean indicating success.
 */
export class ExecCustom implements Actuator {
  private conn: Dut;
  private cb: (h: DutHandle) => Promise<boolean> | boolean;
  private exec_clean: boolean;

  constructor(
    conn: Dut,
    cb: (h: DutHandle) => Promise<boolean> | boolean,
    exec_clean: boolean = false,
  ) {
    this.conn = conn;
    this.cb = cb;
    this.exec_clean = exec_clean;
  }

  async start(): Promise<boolean> {
    try {
      const handle = new DutHandle(this.conn);
      const ret = await this.cb(handle);
      return !!ret;
    } catch (e) {
      console.error("ExecCustom Error:", e);
      return false;
    }
  }

  public is_exec_clean() {
    return this.exec_clean;
  }
}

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

enum CompareType {
  E_GreaterThan,
  E_LessThan,
  E_EqualTo,
  E_Between,
}

interface NumberCompare {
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
