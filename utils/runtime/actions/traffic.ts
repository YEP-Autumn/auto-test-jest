import {
  sleep,
  STR_DEBUG_INFO,
  STR_FAILED,
  STR_SUCCESS,
  isPacketCheckDebug,
} from "../../shared/base";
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
import { TransmitMode as TransmitModeValue } from "../../domain/packet/types";
import { FieldType } from "../../domain/packet";
import type { StreamPort } from "../../domain/traffic/stream-port";
import type { Actuator } from "./common";
import {
  CompareType,
  type NumberCompare,
  type PacketCheckParam,
  type PacketSendParam,
} from "./types";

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

