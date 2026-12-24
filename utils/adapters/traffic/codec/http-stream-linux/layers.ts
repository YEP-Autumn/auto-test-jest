/**
 * PacketSpec -> http-stream-linux FlowTemplate.layers 映射。
 *
 * 与旧 gRPC HeaderInstance 的区别：
 * - 协议用名字表达（ethernet/ipv4/udp...），不再用数值 HeaderType；
 * - 字段名使用 http-stream-linux 支持的 camelCase（服务端会转成引擎 snake_case）；
 * - modifier 是字段级对象，不再挂在 HeaderInstance.fields 上；
 * - SNMP / RAW 由上层转成 payload，不在这里生成协议层。
 */

import {
  FieldType,
  normalizeMacAddress,
  normalizeOui,
  type HeaderOption,
  type PacketLayer,
  type PacketSpec,
} from "../../../../domain/packet/model";
import {
  ModifierField,
  ModifierMode,
  type PacketModifierParam,
} from "../../../../domain/packet/types";
import { ipv4ToBuffer, macToBuffer } from "../../../../domain/packet/address";
import type {
  HttpStreamLinuxFieldScalar,
  HttpStreamLinuxFieldValue,
  HttpStreamLinuxHeaderOption,
  HttpStreamLinuxLayer,
  HttpStreamLinuxModifier,
  HttpStreamLinuxScalar,
} from "../../http-stream-linux/types";

const LAYER_PROTOCOL: Partial<Record<FieldType, string>> = {
  [FieldType.EthernetII]: "ethernet",
  [FieldType.VLAN]: "vlan",
  [FieldType.IPv4]: "ipv4",
  [FieldType.IPv6]: "ipv6",
  [FieldType.TCP]: "tcp",
  [FieldType.UDP]: "udp",
  [FieldType.ARP]: "arp",
  [FieldType.ICMP]: "icmp",
  [FieldType.Dot3]: "dot3",
  [FieldType.LLC]: "llc",
  [FieldType.SNAP]: "snap",
  [FieldType.MPLS]: "mpls",
};

const UNSUPPORTED_LAYERS: Partial<Record<FieldType, string>> = {
  [FieldType.RAW]: "RAW（应作为 payload）",
  [FieldType.SNMP]: "SNMP（应编码为 payload）",
  [FieldType.ControlWord]: "ControlWord",
};

type ValueKind = "mac" | "ipv4" | "u64";

interface ModifierTarget {
  layerType: FieldType;
  fieldName: string;
  valueKind: ValueKind;
}

const MODIFIER_TARGETS: Partial<Record<ModifierField, ModifierTarget>> = {
  [ModifierField.EthernetII_MAC_SRC]: {
    layerType: FieldType.EthernetII,
    fieldName: "src",
    valueKind: "mac",
  },
  [ModifierField.EthernetII_MAC_DST]: {
    layerType: FieldType.EthernetII,
    fieldName: "dst",
    valueKind: "mac",
  },
  [ModifierField.IPv4_IP_SRC]: {
    layerType: FieldType.IPv4,
    fieldName: "src",
    valueKind: "ipv4",
  },
  [ModifierField.IPv4_IP_DST]: {
    layerType: FieldType.IPv4,
    fieldName: "dst",
    valueKind: "ipv4",
  },
  [ModifierField.TCP_PORT_SRC]: {
    layerType: FieldType.TCP,
    fieldName: "srcPort",
    valueKind: "u64",
  },
  [ModifierField.TCP_PORT_DST]: {
    layerType: FieldType.TCP,
    fieldName: "dstPort",
    valueKind: "u64",
  },
  [ModifierField.UDP_PORT_SRC]: {
    layerType: FieldType.UDP,
    fieldName: "srcPort",
    valueKind: "u64",
  },
  [ModifierField.UDP_PORT_DST]: {
    layerType: FieldType.UDP,
    fieldName: "dstPort",
    valueKind: "u64",
  },
  [ModifierField.Dot3_MAC_SRC]: {
    layerType: FieldType.Dot3,
    fieldName: "src",
    valueKind: "mac",
  },
  [ModifierField.Dot3_MAC_DST]: {
    layerType: FieldType.Dot3,
    fieldName: "dst",
    valueKind: "mac",
  },
};

const MODIFIER_MODE: Record<ModifierMode, HttpStreamLinuxModifier["mode"]> = {
  [ModifierMode.Increment]: "increment",
  [ModifierMode.Decrement]: "decrement",
  [ModifierMode.Random]: "random",
};

type ModifierIndex = Map<
  string,
  { param: PacketModifierParam; target: ModifierTarget }
>;

function modifierKey(layerType: FieldType, fieldName: string): string {
  return `${layerType}:${fieldName}`;
}

function buildModifierIndex(
  modifiers: PacketModifierParam[] = [],
): ModifierIndex {
  const index: ModifierIndex = new Map();
  for (const param of modifiers) {
    const target = MODIFIER_TARGETS[param.modifier_field];
    if (!target) continue;
    index.set(modifierKey(target.layerType, target.fieldName), {
      param,
      target,
    });
  }
  return index;
}

function parseScalar(
  kind: ValueKind,
  value: string | number,
): HttpStreamLinuxFieldScalar {
  if (kind === "u64") return Number(value);
  const bytes =
    kind === "mac" ? macToBuffer(String(value)) : ipv4ToBuffer(String(value));
  return { raw: `0x${bytes.toString("hex")}` };
}

function toModifier(
  param: PacketModifierParam,
  kind: ValueKind,
): HttpStreamLinuxModifier {
  const modifier: HttpStreamLinuxModifier = {
    mode: MODIFIER_MODE[param.mode] ?? "increment",
    start: parseScalar(kind, param.start_value),
    count: param.count,
  };
  if (param.step !== undefined) modifier.step = param.step;
  if (param.end_value !== undefined) {
    modifier.end = parseScalar(kind, param.end_value);
  }
  return modifier;
}

/**
 * 添加字段：如果该字段配置了 modifier，则用 { value, modifier } 表达，
 * 否则写普通标量。
 */
function addField(
  fields: Record<string, HttpStreamLinuxFieldValue>,
  name: string,
  value: HttpStreamLinuxScalar | null | undefined,
  layerType: FieldType,
  modifiers: ModifierIndex,
): void {
  const modifier = modifiers.get(modifierKey(layerType, name));
  if (modifier) {
    const start = parseScalar(
      modifier.target.valueKind,
      modifier.param.start_value,
    );
    fields[name] = {
      value: start,
      modifier: toModifier(modifier.param, modifier.target.valueKind),
    };
    return;
  }
  if (value !== undefined && value !== null) fields[name] = value;
}

function decodeOptionHex(hex: string, label: string): string {
  const normalized =
    hex.startsWith("0x") || hex.startsWith("0X") ? hex.slice(2) : hex;
  if (normalized.length % 2 !== 0) {
    throw new Error(
      `[http-stream-linux] ${label} option data 必须是偶数长度 hex`,
    );
  }
  if (!/^[0-9a-fA-F]*$/.test(normalized)) {
    throw new Error(`[http-stream-linux] ${label} option data 含非 hex 字符`);
  }
  return normalized;
}

function normalizeOptions(
  raw: HeaderOption[] | number | Buffer | undefined,
  label: string,
): HttpStreamLinuxHeaderOption[] | undefined {
  if (raw === undefined || raw === null) return undefined;
  if (!Array.isArray(raw)) {
    throw new Error(
      `[http-stream-linux] ${label} options 现在需要数组，例如 ` +
        `[{ type: 148, data: "0000" }]`,
    );
  }
  if (raw.length === 0) return undefined;

  let wireLength = 0;
  const options = raw.map((option, index) => {
    if (!option || typeof option !== "object") {
      throw new Error(
        `[http-stream-linux] ${label} options[${index}] 必须是对象`,
      );
    }
    const type = Number(option.type);
    if (!Number.isInteger(type) || type < 0 || type > 255) {
      throw new Error(
        `[http-stream-linux] ${label} options[${index}].type 必须在 0..255`,
      );
    }

    let data: string | undefined;
    if (typeof option.data === "string") {
      data = decodeOptionHex(option.data, label);
    } else if (Buffer.isBuffer(option.data)) {
      data = option.data.toString("hex");
    } else if (option.data !== undefined && option.data !== null) {
      throw new Error(
        `[http-stream-linux] ${label} options[${index}].data 必须是 Buffer 或 hex 字符串`,
      );
    }

    // EOL(0)/NOP(1) 只有 1 字节；SACK permitted(4) 没有 data。
    if ((type === 0 || type === 1 || type === 4) && data && data.length > 0) {
      throw new Error(
        `[http-stream-linux] ${label} option type=${type} 不应该带 data`,
      );
    }
    wireLength +=
      type === 0 || type === 1 ? 1 : 2 + (data ? data.length / 2 : 0);
    return data === undefined ? { type } : { type, data };
  });

  const padded = Math.ceil(wireLength / 4) * 4;
  if (padded > 40) {
    throw new Error(
      `[http-stream-linux] ${label} options 对齐后 ${padded}B，超过 40B 上限`,
    );
  }
  return options;
}

function ethernetFields(
  field: any,
  modifiers: ModifierIndex,
): Record<string, HttpStreamLinuxFieldValue> {
  const fields: Record<string, HttpStreamLinuxFieldValue> = {};
  if (field.dst != null) {
    addField(
      fields,
      "dst",
      normalizeMacAddress(String(field.dst)),
      FieldType.EthernetII,
      modifiers,
    );
  }
  if (field.src != null) {
    addField(
      fields,
      "src",
      normalizeMacAddress(String(field.src)),
      FieldType.EthernetII,
      modifiers,
    );
  }
  addField(fields, "ethertype", field.type, FieldType.EthernetII, modifiers);
  return fields;
}

function vlanFields(
  field: any,
  modifiers: ModifierIndex,
): Record<string, HttpStreamLinuxFieldValue> {
  const fields: Record<string, HttpStreamLinuxFieldValue> = {};
  addField(fields, "pcp", field.prio, FieldType.VLAN, modifiers);
  addField(fields, "dei", field.dei, FieldType.VLAN, modifiers);
  addField(fields, "vid", field.vlan, FieldType.VLAN, modifiers);
  addField(fields, "ethertype", field.type, FieldType.VLAN, modifiers);
  return fields;
}

function mplsFields(
  field: any,
  modifiers: ModifierIndex,
): Record<string, HttpStreamLinuxFieldValue> {
  const fields: Record<string, HttpStreamLinuxFieldValue> = {};
  addField(fields, "label", field.label, FieldType.MPLS, modifiers);
  // 引擎/服务端的 MPLS 字段名是 tc（traffic class），不是 cos。
  addField(fields, "tc", field.cos, FieldType.MPLS, modifiers);
  addField(fields, "s", field.s, FieldType.MPLS, modifiers);
  addField(fields, "ttl", field.ttl, FieldType.MPLS, modifiers);
  return fields;
}

function ipv4Fields(
  field: any,
  modifiers: ModifierIndex,
): Record<string, HttpStreamLinuxFieldValue> {
  const fields: Record<string, HttpStreamLinuxFieldValue> = {};
  addField(fields, "version", field.version, FieldType.IPv4, modifiers);
  addField(fields, "ihl", field.ihl, FieldType.IPv4, modifiers);
  if (field.tos != null) {
    addField(
      fields,
      "dscp",
      (Number(field.tos) >> 2) & 0x3f,
      FieldType.IPv4,
      modifiers,
    );
    addField(
      fields,
      "ecn",
      Number(field.tos) & 0x03,
      FieldType.IPv4,
      modifiers,
    );
  }
  addField(fields, "totalLen", field.len, FieldType.IPv4, modifiers);
  addField(fields, "id", field.id, FieldType.IPv4, modifiers);
  if (field.frag != null) {
    addField(
      fields,
      "flags",
      (Number(field.frag) >> 13) & 0x07,
      FieldType.IPv4,
      modifiers,
    );
    addField(
      fields,
      "fragOff",
      Number(field.frag) & 0x1fff,
      FieldType.IPv4,
      modifiers,
    );
  }
  addField(fields, "ttl", field.ttl, FieldType.IPv4, modifiers);
  addField(fields, "proto", field.proto, FieldType.IPv4, modifiers);
  addField(fields, "csum", field.chksum, FieldType.IPv4, modifiers);
  if (field.src != null) {
    addField(fields, "src", String(field.src), FieldType.IPv4, modifiers);
  }
  if (field.dst != null) {
    addField(fields, "dst", String(field.dst), FieldType.IPv4, modifiers);
  }
  return fields;
}

function ipv6Fields(
  field: any,
  modifiers: ModifierIndex,
): Record<string, HttpStreamLinuxFieldValue> {
  const fields: Record<string, HttpStreamLinuxFieldValue> = {};
  addField(fields, "version", field.version, FieldType.IPv6, modifiers);
  addField(fields, "trafficClass", field.tc, FieldType.IPv6, modifiers);
  addField(fields, "flowLabel", field.fl, FieldType.IPv6, modifiers);
  addField(fields, "payloadLen", field.plen, FieldType.IPv6, modifiers);
  addField(fields, "nextHeader", field.nh, FieldType.IPv6, modifiers);
  addField(fields, "hopLimit", field.hlim, FieldType.IPv6, modifiers);
  if (field.src != null) {
    addField(fields, "src", String(field.src), FieldType.IPv6, modifiers);
  }
  if (field.dst != null) {
    addField(fields, "dst", String(field.dst), FieldType.IPv6, modifiers);
  }
  return fields;
}

const TCP_FLAG_FIELDS: Array<[string, number]> = [
  ["ns", 0x100],
  ["cwr", 0x80],
  ["ece", 0x40],
  ["urg", 0x20],
  ["ackFlag", 0x10],
  ["psh", 0x08],
  ["rst", 0x04],
  ["syn", 0x02],
  ["fin", 0x01],
];

function tcpFields(
  field: any,
  modifiers: ModifierIndex,
): Record<string, HttpStreamLinuxFieldValue> {
  const fields: Record<string, HttpStreamLinuxFieldValue> = {};
  addField(fields, "srcPort", field.sport, FieldType.TCP, modifiers);
  addField(fields, "dstPort", field.dport, FieldType.TCP, modifiers);
  addField(fields, "seq", field.seq, FieldType.TCP, modifiers);
  addField(fields, "ack", field.ack, FieldType.TCP, modifiers);
  addField(fields, "dataOff", field.dataofs, FieldType.TCP, modifiers);
  addField(fields, "reserved", field.rsv, FieldType.TCP, modifiers);
  if (field.flags != null) {
    for (const [name, bit] of TCP_FLAG_FIELDS) {
      if ((Number(field.flags) & bit) !== 0) {
        addField(fields, name, 1, FieldType.TCP, modifiers);
      }
    }
  }
  addField(fields, "window", field.window, FieldType.TCP, modifiers);
  addField(fields, "csum", field.chksum, FieldType.TCP, modifiers);
  addField(fields, "urgPtr", field.urgptr, FieldType.TCP, modifiers);
  return fields;
}

function udpFields(
  field: any,
  modifiers: ModifierIndex,
): Record<string, HttpStreamLinuxFieldValue> {
  const fields: Record<string, HttpStreamLinuxFieldValue> = {};
  addField(fields, "srcPort", field.sport, FieldType.UDP, modifiers);
  addField(fields, "dstPort", field.dport, FieldType.UDP, modifiers);
  addField(fields, "len", field.len, FieldType.UDP, modifiers);
  addField(fields, "csum", field.chksum, FieldType.UDP, modifiers);
  return fields;
}

function icmpFields(
  field: any,
  modifiers: ModifierIndex,
): Record<string, HttpStreamLinuxFieldValue> {
  const fields: Record<string, HttpStreamLinuxFieldValue> = {};
  for (const name of ["type", "code", "csum", "id", "seq"] as const) {
    addField(fields, name, field[name], FieldType.ICMP, modifiers);
  }
  return fields;
}

function arpFields(
  field: any,
  modifiers: ModifierIndex,
): Record<string, HttpStreamLinuxFieldValue> {
  const fields: Record<string, HttpStreamLinuxFieldValue> = {};
  addField(fields, "hwType", field.hwtype, FieldType.ARP, modifiers);
  addField(fields, "protoType", field.ptype, FieldType.ARP, modifiers);
  addField(fields, "hwLen", field.hwlen, FieldType.ARP, modifiers);
  addField(fields, "protoLen", field.plen, FieldType.ARP, modifiers);
  addField(fields, "opcode", field.op, FieldType.ARP, modifiers);
  if (field.hwsrc != null) {
    addField(
      fields,
      "senderMac",
      normalizeMacAddress(String(field.hwsrc)),
      FieldType.ARP,
      modifiers,
    );
  }
  if (field.psrc != null) {
    addField(fields, "senderIp", String(field.psrc), FieldType.ARP, modifiers);
  }
  if (field.hwdst != null) {
    addField(
      fields,
      "targetMac",
      normalizeMacAddress(String(field.hwdst)),
      FieldType.ARP,
      modifiers,
    );
  }
  if (field.pdst != null) {
    addField(fields, "targetIp", String(field.pdst), FieldType.ARP, modifiers);
  }
  return fields;
}

function dot3Fields(
  field: any,
  modifiers: ModifierIndex,
): Record<string, HttpStreamLinuxFieldValue> {
  const fields: Record<string, HttpStreamLinuxFieldValue> = {};
  if (field.dst != null) {
    addField(
      fields,
      "dst",
      normalizeMacAddress(String(field.dst)),
      FieldType.Dot3,
      modifiers,
    );
  }
  if (field.src != null) {
    addField(
      fields,
      "src",
      normalizeMacAddress(String(field.src)),
      FieldType.Dot3,
      modifiers,
    );
  }
  // 显式 len 必须下发：AX 的 compile_dot3_length 会保留 forced length；
  // 不下发时 engine 会按实际固定帧长重算 length。
  if (field.len != undefined && field.len !== null) {
    addField(fields, "length", Number(field.len), FieldType.Dot3, modifiers);
  }
  return fields;
}

function llcFields(
  field: any,
  modifiers: ModifierIndex,
): Record<string, HttpStreamLinuxFieldValue> {
  const fields: Record<string, HttpStreamLinuxFieldValue> = {};
  for (const name of ["dsap", "ssap", "control"] as const) {
    addField(fields, name, field[name], FieldType.LLC, modifiers);
  }
  return fields;
}

function snapFields(
  field: any,
  modifiers: ModifierIndex,
): Record<string, HttpStreamLinuxFieldValue> {
  const fields: Record<string, HttpStreamLinuxFieldValue> = {};
  // SNAP OUI 是 3 字节字段；服务端需要 hex 字符串。
  const oui = normalizeOui(field.oui).toString(16).padStart(6, "0");
  addField(fields, "oui", oui, FieldType.SNAP, modifiers);
  addField(fields, "pid", field.pid, FieldType.SNAP, modifiers);
  return fields;
}

function layerToAgent(
  layer: PacketLayer,
  modifiers: ModifierIndex,
): HttpStreamLinuxLayer {
  const protocol = LAYER_PROTOCOL[layer.type];
  if (!protocol) {
    const label = UNSUPPORTED_LAYERS[layer.type] ?? `FieldType(${layer.type})`;
    throw new Error(
      `[http-stream-linux] PacketBuilder 的 ${label} 层无法映射到 layers`,
    );
  }

  const field = layer.field ?? {};
  let fields: Record<string, HttpStreamLinuxFieldValue> = {};
  let options: HttpStreamLinuxHeaderOption[] | undefined;
  switch (layer.type) {
    case FieldType.EthernetII:
      fields = ethernetFields(field.ether, modifiers);
      break;
    case FieldType.VLAN:
      fields = vlanFields(field.vlan, modifiers);
      break;
    case FieldType.MPLS:
      fields = mplsFields(field.mpls, modifiers);
      break;
    case FieldType.IPv4:
      options = normalizeOptions(field.ipv4?.options, "IPv4");
      fields = ipv4Fields(field.ipv4, modifiers);
      break;
    case FieldType.IPv6:
      fields = ipv6Fields(field.ipv6, modifiers);
      break;
    case FieldType.TCP:
      options = normalizeOptions(field.tcp?.options, "TCP");
      fields = tcpFields(field.tcp, modifiers);
      break;
    case FieldType.UDP:
      fields = udpFields(field.udp, modifiers);
      break;
    case FieldType.ICMP:
      fields = icmpFields(field.icmp, modifiers);
      break;
    case FieldType.ARP:
      fields = arpFields(field.arp, modifiers);
      break;
    case FieldType.Dot3:
      fields = dot3Fields(field.dot3, modifiers);
      break;
    case FieldType.LLC:
      fields = llcFields(field.llc, modifiers);
      break;
    case FieldType.SNAP:
      fields = snapFields(field.snap, modifiers);
      break;
    default:
      throw new Error(`[http-stream-linux] 未处理的报文层: ${layer.type}`);
  }

  const layerOut: HttpStreamLinuxLayer = { protocol, fields };
  if (options) layerOut.options = options;
  return layerOut;
}

export function packetToLayers(
  packet: PacketSpec,
  modifiers: PacketModifierParam[] = [],
): HttpStreamLinuxLayer[] {
  const index = buildModifierIndex(modifiers);
  return packet.layers.map((layer) => layerToAgent(layer, index));
}

/** 一个 option 在报文里占用的字节数（含 4 字节对齐） */
export function optionBytesLength(
  options?: HttpStreamLinuxHeaderOption[],
): number {
  if (!options || options.length === 0) return 0;
  let wireLength = 0;
  for (const option of options) {
    wireLength +=
      option.type === 0 || option.type === 1
        ? 1
        : 2 + (option.data ? option.data.length / 2 : 0);
  }
  return Math.ceil(wireLength / 4) * 4;
}

const LAYER_BASE_LENGTH: Record<string, number> = {
  ethernet: 14,
  vlan: 4,
  ipv4: 20,
  ipv6: 40,
  tcp: 20,
  udp: 8,
  arp: 28,
  icmp: 8,
  mpls: 4,
  dot3: 14,
  llc: 3,
  snap: 5,
};

export function layerLength(layer: HttpStreamLinuxLayer): number {
  return (
    (LAYER_BASE_LENGTH[layer.protocol] ?? 0) + optionBytesLength(layer.options)
  );
}

export function layersLengthTotal(layers: HttpStreamLinuxLayer[]): number {
  return layers.reduce((sum, layer) => sum + layerLength(layer), 0);
}
