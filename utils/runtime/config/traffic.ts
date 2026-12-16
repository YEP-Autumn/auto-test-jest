/**
 * 流量端口配置（组合根输入）。
 *
 * 数组顺序就是逻辑端口：
 *   [0] -> StreamPort.A
 *   [1] -> StreamPort.B
 *   ...
 *
 * 实际配置在 config/env/default.json 的 traffic.ports，
 * 本机可覆盖 config/env/local.json。
 */

import { loadConfig } from "./loader";

const config = loadConfig();

/** 逻辑端口列表；数组下标即 A/B/C... */
export const streamPorts = config.traffic.ports;

/** http-renix 全局服务端默认配置；端口可用 traffic.ports[].httpRenix 覆盖 */
export const trafficHttpRenix = config.traffic.backends.httpRenix;
