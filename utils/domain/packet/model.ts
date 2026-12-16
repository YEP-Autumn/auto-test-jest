/**
 * 与具体打流/抓包后端无关的报文模型与构建器。
 *
 * 这里只描述"要构造什么报文"，不负责序列化：
 * - Renix HTTP 后端用 codec/thrift/renix 转成 thrift packet；
 * - stream-linux 后端用 codec/http-stream-linux/layers 转成 FlowTemplate.layers；
 * - 抓包统一用 codec/frame/decode 解码原始以太网帧/pcap。
 *
 * 层对象的结构保持与原 thrift 模型一致（{ type, field: { ether | vlan | ... } }），
 * 因此 packet/match 与 packet/format 可以继续直接复用。
 */

/** 协议层类型，数值与原 thrift FieldType 保持一致（SNAP 除外，见下） */
export enum FieldType {
  EthernetII = 1,
  VLAN = 2,
  IPv4 = 3,
  IPv6 = 4,
  TCP = 5,
  UDP = 6,
  ICMP = 7,
  ARP = 8,
  RAW = 9,
  Dot3 = 10,
  LLC = 11,
  SNMP = 12,
  MPLS = 13,
  ControlWord = 14,
  /** SNAP 在 thrift 中没有对应结构，为避免与 MPLS=13 冲突顺延为 15 */
  SNAP = 15,
}

/**
 * 单个协议层。
 * field 里只会有且仅有一个非空键：ether / vlan / ipv4 / ipv6 / arp / tcp /
 * udp / icmp / raw / dot3 / llc / snmp / mpls / control_word / snap。
 */
export interface PacketLayer {
  type: FieldType;
  field: Record<string, any>;
}

/** 一个待发送/待比较的报文 */
export interface PacketSpec {
  layers: PacketLayer[];
}

// PacketBuilder 参数接口定义
export interface EthernetOptions {
  dst?: string;
  src?: string;
  type?: number;
}

export interface ARPOptions {
  hwtype?: number;
  ptype?: number;
  hwlen?: number;
  plen?: number;
  op?: number;
  hwsrc?: string;
  psrc?: string;
  hwdst?: string;
  pdst?: string;
}

export interface VLANOptions {
  prio?: number;
  dei?: number;
  vlan?: number;
  type?: number;
}

export interface MPLSOptions {
  /** 20-bit label value */
  label?: number;
  /** 3-bit traffic class / EXP */
  cos?: number;
  /** bottom-of-stack flag，栈底为 1 */
  s?: number;
  ttl?: number;
}

export interface ControlWordOptions {
  /** 4-bit，固定 0 */
  zero?: number;
  /** 12-bit */
  reserved?: number;
  /** 16-bit sequence number */
  seq?: number;
}

/**
 * 单个 IP/TCP option。
 *
 * `type` 用 IANA 编号；`data` 不包含 type/length，例如 TCP MSS:
 * `{ type: 2, data: "05b4" }` 对应线上 `02 04 05 b4`。
 *
 * EOL(0)、NOP(1)、SACK permitted(4) 没有 data。
 */
export interface HeaderOption {
  type: number;
  data?: Buffer | string;
}

export interface IPv4Options {
  version?: number;
  ihl?: number;
  tos?: number;
  len?: number;
  id?: number;
  frag?: number;
  flags?: number;
  ttl?: number;
  proto?: number;
  chksum?: number;
  src?: string;
  dst?: string;
  /**
   * IPv4 options 列表；引擎会自动生成 length、按 4 字节对齐并修正 IHL。
   * 总数不能超过 40B（IPv4 头最大 60B）。
   *
   * 兼容旧字段：`number` 只表示旧 thrift 的 options 字段，当前后端不支持，
   * 发送时会报明确错误。
   */
  options?: HeaderOption[] | number;
}

export interface IPv6Options {
  version?: number;
  tc?: number;
  fl?: number;
  plen?: number;
  nh?: number;
  hlim?: number;
  src?: string;
  dst?: string;
}

export interface TCPOptions {
  sport?: number;
  dport?: number;
  seq?: number;
  ack?: number;
  dataofs?: number;
  rsv?: number;
  flags?: number;
  window?: number;
  chksum?: number;
  urgptr?: number;
  /**
   * TCP options 列表；引擎会自动生成 length、按 4 字节对齐并修正
   * data offset。总数不能超过 40B（TCP 头最大 60B）。
   *
   * 兼容旧字段：`Buffer` 只表示旧 thrift 的 options 字段，当前后端不支持，
   * 发送时会报明确错误。
   */
  options?: HeaderOption[] | Buffer;
}

export interface UDPOptions {
  sport?: number;
  dport?: number;
  len?: number;
  chksum?: number;
}

export interface ICMPOptions {
  type?: number;
  code?: number;
  chksum?: number;
  id?: number;
  seq?: number;
}

export interface RAWOptions {
  /** 原始负载：Buffer 视为二进制；string 视为 UTF-8 文本 */
  payload?: Buffer | string;
}

/** RAW 层的载荷编码：base64 用于二进制，utf8 用于文本 */
export type RawPayloadEncoding = "base64" | "utf8";

export interface RawField {
  payload?: string;
  encoding?: RawPayloadEncoding;
}

/**
 * 把 RAW 层载荷还原成字节。
 *
 * `setRaw` 总是写入 `encoding`；没有 encoding 的历史数据按 UTF-8 文本处理，
 * 兼容 Renix 直接把字符串当作报文字节的旧行为。
 */
export function rawPayloadBytes(raw: RawField | undefined | null): Buffer {
  const payload = raw?.payload;
  if (payload === undefined || payload === null) return Buffer.alloc(0);
  return Buffer.from(
    String(payload),
    raw?.encoding === "base64" ? "base64" : "utf8",
  );
}

export interface Dot3Options {
  dst?: string;
  src?: string;
  /** 802.3 length 字段；指定后原样下发（可构造错误长度），未指定由引擎按实际数据长度回填 */
  len?: number;
}

export interface LLCOptions {
  dsap?: number;
  ssap?: number;
  ctrl?: number;
}

export interface SNAPOptions {
  /** 24-bit OUI；支持数字、3 字节 Buffer 或 hex 字符串（如 "000000" / "0x000000"） */
  oui?: number | Buffer | string;
  /** SNAP PID，通常就是内层 ethertype，如 0x0800 */
  pid?: number;
}

export interface VarbindOptions {
  /** 点分形式 OID，如 "1.3.6.1.2.1.1.1.0"；期望值可用正则匹配 */
  oid?: string | RegExp;
  /** 值字符串：INTEGER 为十进制数；OCTET STRING 为 UTF-8 文本；期望值可用正则匹配 */
  value?: string | RegExp;
  /** 0/缺省=无值(GET 用)，2=INTEGER，4=OCTET STRING，5=NULL，6=OID */
  value_type?: number;
}

export interface SNMPOptions {
  /** 0=v1, 1=v2c, 3=v3 */
  version?: number;
  /** v1/v2c 社区名 */
  community?: string;
  /** 0=GET,1=NEXT,2=RESPONSE,3=SET,4=TRAPv1,5=BULK,6=INFORM,7=TRAPv2 */
  pdu_type?: number;
  /** PDU request-id */
  request_id?: number;
  varbinds?: VarbindOptions[];
  /** RESPONSE 用 */
  error?: number;
  error_index?: number;
  /** TRAPv1 */
  enterprise?: string;
  /** TRAPv1 */
  agent_addr?: string;
  /** TRAPv1 */
  generic_trap?: number;
  /** TRAPv1 */
  specific_trap?: number;
  /** TRAPv1 (timetick) */
  time_stamp?: number;
  /** BULK */
  non_repeaters?: number;
  /** BULK */
  max_repetitions?: number;
  /** v3 msgGlobalData.msgID */
  msg_id?: number;
  /** v3 msgGlobalData.msgMaxSize */
  msg_max_size?: number;
  /** v3 msgGlobalData.msgFlags（bit0=auth, bit1=priv, bit2=reportable） */
  msg_flags?: number;
  /** v3 msgSecurityModel（3=USM） */
  msg_security_model?: number;
  /** v3 USM msgAuthoritativeEngineID（十六进制） */
  engine_id?: string;
  /** v3 USM msgAuthoritativeEngineBoots */
  engine_boots?: number;
  /** v3 USM msgAuthoritativeEngineTime */
  engine_time?: number;
  /** v3 USM msgUserName */
  user_name?: string;
  /** v3 USM msgAuthenticationParameters（十六进制） */
  auth_params?: string;
  /** v3 USM msgPrivacyParameters（十六进制） */
  privacy_params?: string;
  /** v3 scopedPDU contextEngineID（十六进制） */
  context_engine_id?: string;
  /** v3 scopedPDU contextName */
  context_name?: string;
}

/**
 * 将 MAC 地址转换为冒号分隔的格式。
 * 支持三种格式：
 * - 冒号分隔格式：00:00:00:12:30:10
 * - 点分十六进制格式：0000.0012.3010
 * - 点分十六进制缩写格式：1.1.1（会扩展为 00:01:00:01:00:01）
 */
export function normalizeMacAddress(macAddress: string): string {
  if (macAddress.includes(":")) {
    return macAddress;
  }

  if (macAddress.includes(".")) {
    const parts = macAddress.split(".");
    if (parts.length === 3) {
      return parts
        .map((part) => {
          const padded = part.padStart(4, "0");
          return `${padded.substring(0, 2)}:${padded.substring(2, 4)}`;
        })
        .join(":");
    }
  }

  return macAddress;
}

/**
 * 归一化 SNAP OUI 为 24-bit 数字，便于期望值与抓包解码直接比较。
 */
export function normalizeOui(
  oui: number | Buffer | string | undefined,
): number {
  if (oui === undefined || oui === null) return 0;
  if (typeof oui === "number") return oui & 0xffffff;
  if (Buffer.isBuffer(oui)) {
    if (oui.length > 3)
      throw new Error(`SNAP OUI 必须是 3 字节: ${oui.length}`);
    let value = 0;
    for (const byte of oui) value = (value << 8) | byte;
    return value & 0xffffff;
  }
  const text = String(oui).trim();
  const value = parseInt(text.startsWith("0x") ? text.slice(2) : text, 16);
  if (!Number.isInteger(value) || value < 0 || value > 0xffffff) {
    throw new Error(`无效的 SNAP OUI: ${oui}`);
  }
  return value;
}

/**
 * 以太网报文构建器。
 *
 * 接口保持向后兼容，内部只记录中立的协议层描述；具体后端在发送时再决定
 * 编码方式（thrift / raw frame / pcap）。
 */
export class PacketBuilder {
  private layers: PacketLayer[] = [];

  /** 设置以太网 II 帧 */
  setEthernet(options: EthernetOptions = {}): PacketBuilder {
    this.layers.push({
      type: FieldType.EthernetII,
      field: {
        ether: {
          dst: options.dst ? normalizeMacAddress(options.dst) : null,
          src: options.src ? normalizeMacAddress(options.src) : null,
          type: options.type,
        },
      },
    });
    return this;
  }

  /** 设置 VLAN 标签 */
  setVLAN(options: VLANOptions = {}): PacketBuilder {
    this.layers.push({
      type: FieldType.VLAN,
      field: { vlan: { ...options } },
    });
    return this;
  }

  setARP(options: ARPOptions = {}): PacketBuilder {
    this.layers.push({
      type: FieldType.ARP,
      field: {
        arp: {
          ...options,
          hwsrc: options.hwsrc ? normalizeMacAddress(options.hwsrc) : null,
          hwdst: options.hwdst ? normalizeMacAddress(options.hwdst) : null,
        },
      },
    });
    return this;
  }

  /** 设置 IPv4 协议头 */
  setIPv4(options: IPv4Options = {}): PacketBuilder {
    this.layers.push({
      type: FieldType.IPv4,
      field: { ipv4: { ...options } },
    });
    return this;
  }

  setIPv6(options: IPv6Options = {}): PacketBuilder {
    this.layers.push({
      type: FieldType.IPv6,
      field: { ipv6: { ...options } },
    });
    return this;
  }

  setTCP(options: TCPOptions = {}): PacketBuilder {
    this.layers.push({
      type: FieldType.TCP,
      field: { tcp: { ...options } },
    });
    return this;
  }

  setUDP(options: UDPOptions = {}): PacketBuilder {
    this.layers.push({
      type: FieldType.UDP,
      field: { udp: { ...options } },
    });
    return this;
  }

  setICMP(options: ICMPOptions = {}): PacketBuilder {
    this.layers.push({
      type: FieldType.ICMP,
      field: { icmp: { ...options } },
    });
    return this;
  }

  /**
   * 设置原始数据负载。
   *
   * Buffer 按二进制保存（base64 + encoding=base64），string 按 UTF-8 文本保存
   * （原样 + encoding=utf8）。后端用 `rawPayloadBytes` 还原成字节，避免把文本
   * 误当成 base64。
   */
  setRaw(options: RAWOptions = {}): PacketBuilder {
    const isBuffer = options.payload instanceof Buffer;
    const rawPayload = isBuffer
      ? options.payload!.toString("base64")
      : options.payload;
    this.layers.push({
      type: FieldType.RAW,
      field: {
        raw: {
          payload: rawPayload,
          encoding: isBuffer ? "base64" : "utf8",
        },
      },
    });
    return this;
  }

  /** 设置 802.3 原始以太网帧 */
  setDot3(options: Dot3Options = {}): PacketBuilder {
    this.layers.push({
      type: FieldType.Dot3,
      field: {
        dot3: {
          dst: options.dst ? normalizeMacAddress(options.dst) : null,
          src: options.src ? normalizeMacAddress(options.src) : null,
          len: options.len,
        },
      },
    });
    return this;
  }

  /** 设置 LLC（逻辑链路控制）头 */
  setLLC(options: LLCOptions = {}): PacketBuilder {
    this.layers.push({
      type: FieldType.LLC,
      field: { llc: { ...options } },
    });
    return this;
  }

  /** 设置 LLC SNAP 子头（OUI + PID），通常放在 setLLC({dsap:0xaa,ssap:0xaa,ctrl:3}) 之后 */
  setSNAP(options: SNAPOptions = {}): PacketBuilder {
    this.layers.push({
      type: FieldType.SNAP,
      field: {
        snap: {
          oui: normalizeOui(options.oui),
          pid: options.pid === undefined ? 0x0800 : options.pid & 0xffff,
        },
      },
    });
    return this;
  }

  /** 设置 SNMP 报文 */
  setSNMP(options: SNMPOptions = {}): PacketBuilder {
    this.layers.push({
      type: FieldType.SNMP,
      field: { snmp: { ...options } },
    });
    return this;
  }

  /** 设置一个 MPLS 标签；多层标签按调用顺序压栈 */
  setMPLS(options: MPLSOptions = {}): PacketBuilder {
    this.layers.push({
      type: FieldType.MPLS,
      field: { mpls: { ...options } },
    });
    return this;
  }

  /** 设置 PWE3 控制字（zero / reserved / seq） */
  setControlWord(options: ControlWordOptions = {}): PacketBuilder {
    this.layers.push({
      type: FieldType.ControlWord,
      field: { control_word: { ...options } },
    });
    return this;
  }

  /** 获取中立的报文描述 */
  toSpec(): PacketSpec {
    return { layers: this.layers };
  }

  /**
   * 兼容旧接口：返回层列表。
   * 注意返回的是中立层对象，不再是 thrift 生成类的实例。
   */
  getFields(): PacketLayer[] {
    return this.layers;
  }

  /** 清空所有字段 */
  clear(): PacketBuilder {
    this.layers = [];
    return this;
  }
}
