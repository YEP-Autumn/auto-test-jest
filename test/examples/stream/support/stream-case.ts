/**
 * 收发功能用例共用的报文/发送参数构造。
 *
 * 用例只关心“发什么、怎么发、收到什么”，不需要重复拼 TestHelper 动作。
 */

import {
  BurstGapUnit,
  BurstRateUnit,
  PacketBuilder,
  StreamPort,
  TransmitMode,
  type PacketCheckParam,
  type PacketSendParam,
  type TestHelper,
} from "@/utils";

export type TransmitParam = PacketSendParam["transmit_param"];
export type ModifierParams = NonNullable<PacketSendParam["modifier_param"]>;

export const MAC = {
  dst: "00:11:22:33:44:55",
  src: "66:77:88:99:aa:bb",
} as const;

export const IP = {
  src: "198.51.100.10",
  dst: "203.0.113.20",
} as const;

export interface ForwardOptions {
  packet: PacketBuilder;
  expected: PacketBuilder;
  expectedCount: PacketCheckParam["expected_count"];
  transmit: TransmitParam;
  /** 默认 StreamPort.A */
  sendPort?: StreamPort;
  /** 默认 StreamPort.B */
  capturePort?: StreamPort;
  modifiers?: ModifierParams;
  exactLayerTypes?: PacketCheckParam["exact_layer_types"];
  onCount?: PacketCheckParam["onCount"];
  waitTime?: number;
  waitForCompletion?: boolean;
  waitTimeoutMs?: number;
}

/** 标准收发：sendPort 发送 -> StreamPort 直连 -> capturePort 抓包并校验。 */
export async function runForward(
  testHelper: TestHelper,
  options: ForwardOptions,
): Promise<boolean> {
  testHelper.startCapture(options.capturePort ?? StreamPort.B);

  testHelper.addPktSender({
    port: options.sendPort ?? StreamPort.A,
    packet: options.packet,
    modifier_param: options.modifiers,
    transmit_param: options.transmit,
    wait_time: options.waitTime,
    wait_for_completion: options.waitForCompletion,
    wait_timeout_ms: options.waitTimeoutMs,
  });

  testHelper.addPktChecker({
    port: options.capturePort ?? StreamPort.B,
    packet: options.expected,
    expected_count: options.expectedCount,
    exact_layer_types: options.exactLayerTypes,
    onCount: options.onCount,
  });

  await testHelper.startTest();
  return testHelper.result();
}

/** 常用 Ethernet + IPv4 + UDP 报文，允许覆盖少量字段。 */
export function ipv4UdpPacket(
  fields: {
    src?: string;
    dst?: string;
    ttl?: number;
    proto?: number;
    tos?: number;
    sport?: number;
    dport?: number;
  } = {},
): PacketBuilder {
  return new PacketBuilder()
    .setEthernet({ ...MAC, type: 0x0800 })
    .setIPv4({
      src: fields.src ?? IP.src,
      dst: fields.dst ?? IP.dst,
      ttl: fields.ttl,
      proto: fields.proto ?? 17,
      tos: fields.tos,
    })
    .setUDP({
      sport: fields.sport ?? 1234,
      dport: fields.dport ?? 5678,
    });
}

export function ethernetIpv4(
  fields: { src?: string; dst?: string } = {},
): PacketBuilder {
  return new PacketBuilder().setEthernet({ ...MAC, type: 0x0800 }).setIPv4({
    src: fields.src ?? IP.src,
    dst: fields.dst ?? IP.dst,
    proto: 17,
  });
}

export function step(count: number): TransmitParam {
  return {
    mode: TransmitMode.STEP,
    param: { step_count: count },
  };
}

export function burst(params: {
  size?: number;
  count: number;
  gap?: number;
  gapUnit?: BurstGapUnit;
  rate?: number;
  rateUnit?: BurstRateUnit;
}): TransmitParam {
  return {
    mode: TransmitMode.BURST,
    param: {
      burst_size: params.size ?? 1,
      burst_count: params.count,
      gap: params.gap,
      gap_unit: params.gapUnit,
      rate: params.rate,
      rate_unit: params.rateUnit,
    },
  };
}

export function time(seconds: number): TransmitParam {
  return {
    mode: TransmitMode.TIME,
    param: { time_seconds: seconds },
  };
}

export function continuous(percentRate = 0.01): TransmitParam {
  return {
    mode: TransmitMode.CONTINUOUS,
    param: { percent_rate: percentRate },
  };
}
