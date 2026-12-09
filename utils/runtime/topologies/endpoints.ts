/**
 * 拓扑端点（endpoint）层。
 *
 * 用「符号」描述拓扑中的一端，例如 `dut("A", "D")` 表示 DUTA 的 PortD，
 * `traffic("A")` 表示第 A 个流量端口。
 * 真正的端口信息（device / if_index）在 `resolveEndpoint` 中才解析，
 * 并在缺失时抛出可读错误，而不是静默产生 `undefined`。
 */
import { Config } from "../config/index";
import { streamPorts } from "../config/traffic";
import { StreamPortResolver } from "../traffic/resolver";
import { PortMapping } from "../../domain/topology/model";
import { DutName } from "../../domain/topology/dut";
import { DevicePorts, PORT_INDEX, PortName } from "../../domain/topology/ports";

export type { DutName, PortName };

const DUT_INDEX: Record<DutName, number> = {
  A: 0,
  B: 1,
  C: 2,
  D: 3,
  E: 4,
  F: 5,
  G: 6,
  H: 7,
  I: 8,
  J: 9,
  K: 10,
  L: 11,
};

/** 拓扑中的一端：DUT 的某个端口，或流量端口的某个端口 */
export type Endpoint =
  | { kind: "dut"; dut: DutName; port: PortName }
  | { kind: "traffic"; port: PortName };

/** 构造一个 DUT 端点，例如 dut("A", "D") = DUTA 的 PortD */
export function dut(dutName: DutName, port: PortName): Endpoint {
  return { kind: "dut", dut: dutName, port };
}

/** 构造一个流量端口端点，例如 traffic("A") = 第 A 个流量端口 */
export function traffic(port: PortName): Endpoint {
  return { kind: "traffic", port };
}

/**
 * 把端点解析为真实的端口信息。
 *
 * 这是唯一的解析入口：任何未配置的设备/端口都会在这里抛出明确错误，
 * 从而把「静默 undefined」变成「fail-fast」。
 *
 * 端口存在性统一由 `DevicePorts` 判断，与 CLI 命令模板替换共用同一套能力模型。
 */
export function resolveEndpoint(endpoint: Endpoint): PortMapping {
  if (endpoint.kind === "traffic") {
    return new StreamPortResolver(streamPorts).resolveTopology(endpoint.port);
  }

  const device = Config.dut_list[DUT_INDEX[endpoint.dut]];
  if (!device) {
    throw new Error(
      `DUT ${endpoint.dut} 未在 Config.dut_list 中配置（当前仅 ${Config.dut_list.length} 台）`,
    );
  }

  const ports = new DevicePorts(device.portList);
  ports.require(
    endpoint.port,
    `DUT ${endpoint.dut}（${device.name} / ${device.host}）`,
  );

  const port = device.portMapping[PORT_INDEX[endpoint.port]];
  if (!port) {
    throw new Error(`DUT ${endpoint.dut} 未配置端口 ${endpoint.port}`);
  }
  return port;
}
