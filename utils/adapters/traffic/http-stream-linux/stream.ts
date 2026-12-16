/**
 * SendOptions -> http-stream-linux Stream 的 rate / transmit 映射。
 *
 * 新 API 没有 step 模式，STEP 用“每 burst 1 帧”的 burst 表达；
 * gap 单位统一换算成毫秒。BYTES 间隔没有对应字段，直接报错。
 */

import type { SendOptions } from "../../../contracts/traffic-backend";
import { TransmitMode } from "../../../domain/packet/types";

export interface HttpStreamLinuxRate {
  value: number;
  unit: "pps" | "bps" | "percent" | "bytesPerSecond";
  basis: "port" | "stream";
}

export interface HttpStreamLinuxTransmit {
  mode: "continuous" | "burst" | "time";
  framesPerBurst?: number;
  burstCount?: number;
  burstGapMs?: number;
  durationMs?: number;
}

export interface HttpStreamLinuxStreamRequest {
  name: string;
  portId: string;
  templateId: string;
  rate: HttpStreamLinuxRate;
  transmit: HttpStreamLinuxTransmit;
}

const RATE_UNIT: Record<string, HttpStreamLinuxRate["unit"]> = {
  PERCENT: "percent",
  FRAME_PER_SEC: "pps",
  BYTE_PER_SEC: "bytesPerSecond",
  BPS: "bps",
};

/**
 * AX burst profile 要求 interval > 0；HTTP API 的 burstGapMs 是整数毫秒，
 * 因此 STEP 至少给 1ms。SW 也接受该值，只是 STEP 帧间隔不再是无间隔。
 */
const MIN_BURST_GAP_MS = 1;

function trafficRate(options: SendOptions): HttpStreamLinuxRate {
  const transmit: any = options.transmit;
  const param: any = transmit?.param ?? {};
  if (transmit?.mode === TransmitMode.CONTINUOUS) {
    return {
      value: Number(param.percent_rate ?? 100),
      unit: "percent",
      basis: "port",
    };
  }
  if (transmit?.mode === TransmitMode.BURST && param.rate != null) {
    const unit = RATE_UNIT[String(param.rate_unit ?? "PERCENT").toUpperCase()];
    return {
      value: Number(param.rate),
      unit: unit ?? "percent",
      basis: "port",
    };
  }
  return { value: 100, unit: "percent", basis: "port" };
}

function gapMs(param: any): number | undefined {
  if (param.gap == null) return undefined;
  const gap = Number(param.gap);
  if (!Number.isFinite(gap) || gap < 0) {
    throw new Error(`[http-stream-linux] burst gap 非法：${param.gap}`);
  }
  const unit = String(param.gap_unit ?? "US").toUpperCase();
  let ms: number;
  switch (unit) {
    case "NS":
      ms = gap / 1_000_000;
      break;
    case "US":
      ms = gap / 1_000;
      break;
    case "MS":
      ms = gap;
      break;
    case "SEC":
      ms = gap * 1_000;
      break;
    case "BYTES":
      throw new Error(
        "[http-stream-linux] 新 HTTP API 不支持以 BYTES 表达 burst gap，请改用 NS/US/MS/SEC",
      );
    default:
      throw new Error(
        `[http-stream-linux] burst gap 单位 ${unit} 不支持（可用 NS/US/MS/SEC）`,
      );
  }
  // HTTP API 的 burstGapMs 是整数毫秒；AX 要求 interval > 0。
  // gap 为 0 或小于 1ms 时统一按 1ms 处理，避免被服务端截断成 0。
  return Math.max(MIN_BURST_GAP_MS, Math.ceil(ms));
}

function transmitConfig(options: SendOptions): HttpStreamLinuxTransmit {
  const transmit: any = options.transmit;
  const mode = transmit?.mode;
  const param: any = transmit?.param ?? {};

  if (mode === TransmitMode.CONTINUOUS) {
    return { mode: "continuous" };
  }
  if (mode === TransmitMode.TIME) {
    const seconds = Number(param.time_seconds ?? 0);
    return {
      mode: "time",
      durationMs: Math.max(1, Math.round(seconds * 1000)),
    };
  }
  if (mode === TransmitMode.STEP) {
    return {
      mode: "burst",
      framesPerBurst: 1,
      burstCount: Math.max(1, Number(param.step_count ?? 1)),
      burstGapMs: MIN_BURST_GAP_MS,
    };
  }
  if (mode === TransmitMode.BURST) {
    const config: HttpStreamLinuxTransmit = {
      mode: "burst",
      framesPerBurst: Math.max(1, Number(param.burst_size ?? 1)),
      burstCount: Math.max(1, Number(param.burst_count ?? 1)),
    };
    const gap = gapMs(param);
    config.burstGapMs = gap ?? MIN_BURST_GAP_MS;
    return config;
  }

  // 没给 transmit：按旧后端语义默认 100% 连续发送。
  return { mode: "continuous" };
}

export function durationMsFromOptions(options: SendOptions): number {
  const transmit: any = options.transmit;
  if (transmit?.mode === TransmitMode.TIME) {
    const seconds = Number(transmit.param?.time_seconds ?? 0);
    return Math.max(1, Math.round(seconds * 1000));
  }
  return 0;
}

export function framesFromOptions(options: SendOptions): number {
  if (options.count !== undefined) return Math.max(1, options.count);
  const transmit: any = options.transmit;
  const param: any = transmit?.param ?? {};
  if (transmit?.mode === TransmitMode.STEP) {
    return Math.max(1, Number(param.step_count ?? 1));
  }
  if (transmit?.mode === TransmitMode.BURST) {
    const size = Math.max(1, Number(param.burst_size ?? 1));
    const count = Math.max(1, Number(param.burst_count ?? 1));
    // 防止异常参数把引擎打爆；旧用例里 1000000 是洪泛意图，保留。
    return Math.min(size * count, 10_000_000);
  }
  return 0;
}

export function buildStreamRequest(
  name: string,
  portId: string,
  templateId: string,
  options: SendOptions,
): HttpStreamLinuxStreamRequest {
  return {
    name,
    portId,
    templateId,
    rate: trafficRate(options),
    transmit: transmitConfig(options),
  };
}
