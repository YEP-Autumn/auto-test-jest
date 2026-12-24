/**
 * PacketSpec -> FlowTemplate 请求体。
 *
 * 负责把“协议层”与“payload”拆开：
 * - RAW 只能是最后一层，作为 payload；
 * - SNMP 统一编码成完整 BER 消息作为 payload，避免依赖服务端的 SNMP
 *   固定模板字段表（文档没有 field-catalog，字段名无法保证）；
 * - Dot3 使用 blob，其余使用 custom。
 */

import {
  FieldType,
  rawPayloadBytes,
  type PacketLayer,
  type PacketSpec,
} from "../../../domain/packet/model";
import type { SendOptions } from "../../../contracts/traffic-backend";
import {
  layersLengthTotal,
  packetToLayers,
} from "../codec/http-stream-linux/layers";
import type { HttpStreamLinuxLayer } from "./types";
import { encodeSnmpMessage } from "../codec/snmp";

export interface HttpStreamLinuxTemplateRequest {
  name: string;
  layers: HttpStreamLinuxLayer[];
  length: { mode: "fixed"; fixed: number };
  payload?: { mode: "blob" | "custom"; bytes: string };
}

export interface BuiltTemplate {
  request: HttpStreamLinuxTemplateRequest;
  fixedLen: number;
}

function rawPayloadOf(layer: PacketLayer): Buffer {
  return rawPayloadBytes(layer.field.raw);
}

function dot3LengthOf(layers: PacketLayer[]): number | undefined {
  const layer = layers.find((item) => item.type === FieldType.Dot3);
  const len = layer?.field.dot3?.len;
  return len === undefined || len === null ? undefined : Number(len);
}

function frameLengthForLayers(
  layers: HttpStreamLinuxLayer[],
  dot3PayloadLen?: number,
): number {
  const headerTotal = layersLengthTotal(layers);
  if (dot3PayloadLen !== undefined) {
    return Math.max(14 + dot3PayloadLen, headerTotal);
  }
  return Math.max(64, headerTotal);
}

/**
 * 构造一次发送所需的 FlowTemplate。
 *
 * @param packet PacketBuilder.toSpec()
 * @param options 发送参数（modifiers/fixed_len）
 * @param name 模板名，建议带 auto-test 前缀便于清理
 */
export function buildTemplate(
  packet: PacketSpec,
  options: SendOptions,
  name: string,
): BuiltTemplate {
  const rawIndex = packet.layers.findIndex(
    (layer) => layer.type === FieldType.RAW,
  );
  if (rawIndex >= 0 && rawIndex !== packet.layers.length - 1) {
    throw new Error(
      "[http-stream-linux] RAW 只能作为报文最后一层（其后的字节无法再解析成协议头）",
    );
  }

  const snmpIndex = packet.layers.findIndex(
    (layer) => layer.type === FieldType.SNMP,
  );
  let payloadBytes =
    rawIndex >= 0 ? rawPayloadOf(packet.layers[rawIndex]) : Buffer.alloc(0);
  let headerLayers = packet.layers;

  if (snmpIndex >= 0) {
    if (rawIndex >= 0) {
      throw new Error("[http-stream-linux] SNMP 与 RAW payload 不能同时使用");
    }
    if (snmpIndex !== packet.layers.length - 1) {
      throw new Error("[http-stream-linux] SNMP 必须是最后一层");
    }
    const snmp = packet.layers[snmpIndex].field.snmp ?? {};
    payloadBytes = encodeSnmpMessage(snmp);
    headerLayers = packet.layers.slice(0, snmpIndex);
  }

  if (rawIndex >= 0) {
    headerLayers = headerLayers.filter((_, index) => index !== rawIndex);
  }

  const layers = packetToLayers(
    { layers: headerLayers },
    options.modifiers ?? [],
  );
  const hasPayload = payloadBytes.length > 0;
  const dot3Len = dot3LengthOf(headerLayers);
  const fixedLen =
    options.transmit?.fixed_len && options.transmit.fixed_len > 0
      ? options.transmit.fixed_len
      : hasPayload
        ? Math.max(
            dot3Len !== undefined ? 14 + dot3Len : 64,
            layersLengthTotal(layers) + payloadBytes.length,
          )
        : frameLengthForLayers(layers, dot3Len);

  const request: HttpStreamLinuxTemplateRequest = {
    name,
    layers,
    length: { mode: "fixed", fixed: fixedLen },
  };

  if (hasPayload) {
    const hasDot3 = headerLayers.some((layer) => layer.type === FieldType.Dot3);
    request.payload = {
      mode: hasDot3 ? "blob" : "custom",
      bytes: payloadBytes.toString("base64"),
    };
  }

  return { request, fixedLen };
}
