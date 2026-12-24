# traffic：逻辑端口与会话编排

测试用例只使用逻辑端口 `StreamPort.A/B/C...`，不需要知道后端类型、地址、网卡名或拓扑细节。
实际使用哪个端口由 `config/env/default.json` 的 `traffic.ports` 决定：
**数组顺序就是 A/B/C 映射**，第 0 项 = `StreamPort.A`。

```text
测试脚本
  │  StreamPort.A / StreamPort.B
  ▼
TestHelper                      记录逻辑端口
  │
  ▼
StreamPortResolver              按数组下标读取 streamPorts
  │
  ▼
TrafficSession                  会话编排 / 端口串行化 / 能力校验
  │
  ▼
BackendRegistry                 按服务端 + provider 选择适配器
  ├── RenixHttpBackend        HTTP，backend=renix
  ├── RenixHttpBackend        HTTP，backend=scapy
  └── HttpStreamLinuxBackend      HTTP/JSON，stream-linux
```

## 概念

| 概念           | 说明                                                   |
| -------------- | ------------------------------------------------------ |
| `StreamPort`   | 对外唯一令牌，只含逻辑 id；测试用例只接触这个          |
| `streamPorts`  | 有序端口配置；数组顺序决定 A/B/C 实际使用哪个端口      |
| `ResolvedPort` | 内部解析结果（endpoint + topology），不对外暴露        |
| provider       | `renix` / `scapy` / `stream-linux`，只在配置和内部出现 |

## 使用

```ts
import { PacketBuilder, StreamPort, TransmitMode } from "@/utils";

testHelper.startCapture(StreamPort.B);

testHelper.addPktSender({
  port: StreamPort.A,
  packet: new PacketBuilder()
    .setEthernet({
      dst: "00:11:22:33:44:55",
      src: "66:77:88:99:aa:bb",
      type: 0x0800,
    })
    .setIPv4({ src: "1.1.1.1", dst: "2.2.2.2", ttl: 64, proto: 17 })
    .setUDP({ sport: 1234, dport: 5678 }),
  transmit_param: { mode: TransmitMode.STEP, param: { step_count: 10 } },
});

testHelper.addPktChecker({
  port: StreamPort.B,
  expected_count: 10,
  packet: new PacketBuilder().setEthernet({
    dst: "00:11:22:33:44:55",
    src: "66:77:88:99:aa:bb",
    type: 0x0800,
  }),
});
```

测试代码里不会出现 provider、IP、NPF 设备、`eth1` 或 `topology`。

## 配置

端口定义在 `config/env/default.json`：

```json
{
  "traffic": {
    "ports": [
      {
        "provider": "renix",
        "address": "//172.16.254.11/3/13",
        "topology": { "device": "172.16.9.110", "if_index": 305 }
      },
      {
        "provider": "stream-linux",
        "address": "eth1",
        "topology": { "device": "172.16.9.110", "if_index": 305 }
      }
    ]
  }
}
```

- 调整数组顺序即可改变 `StreamPort.A/B/C` 的物理映射，测试代码不变。
- 本机覆盖写入 `config/env/local.json`；数组整体替换，不做逐项合并。
- 不再支持 `TRAFFIC_PROVIDER`、`TRAFFIC_ADDRESS_*` 等环境变量。

### 后端配置（`traffic.backends`）

后端级配置统一放在 `traffic.backends` 下，按后端实现命名：

- `httpRenix`：Renix / Scapy 共用的信而泰 HTTP 服务端
- `httpStreamLinux`：stream-linux 的 HTTP/JSON 控制面

`traffic.ports[].httpRenix` 可以按端口覆盖 `httpRenix` 的
`baseUrl` / `username` / `password`，未写字段回退到全局配置：

```json
{
  "traffic": {
    "backends": {
      "httpRenix": {
        "baseUrl": "http://172.16.9.1:8001",
        "username": "test",
        "password": "autotest"
      }
    },
    "ports": [
      {
        "provider": "renix",
        "address": "//172.16.254.11/5/1",
        "topology": { "device": "172.16.9.105", "if_index": 47 }
      },
      {
        "provider": "renix",
        "address": "//172.16.254.12/5/1",
        "httpRenix": { "baseUrl": "http://172.16.9.2:8001" },
        "topology": { "device": "172.16.9.106", "if_index": 25 }
      }
    ]
  }
}
```

- 不同 `baseUrl` 会各自创建 transport 并独立登录。
- 同一 `baseUrl` 上的 renix / scapy 仍共享 transport，只登录一次。
- `httpRenix` 覆盖只对 renix / scapy 有效；stream-linux 使用全局
  `traffic.backends.httpStreamLinux.baseUrl`。

### http-stream-linux

```json
{
  "traffic": {
    "backends": {
      "httpStreamLinux": {
        "baseUrl": "http://127.0.0.1:8080/api/v1",
        "token": ""
      }
    }
  }
}
```

契约见 `docs/references/stream-linux/HTTP-API.md`。超时、调试日志、抓包限制等实现参数由适配器内部维护，不在配置中暴露。

## 代码位置

| 路径                                    | 职责                                        |
| --------------------------------------- | ------------------------------------------- |
| `utils/domain/traffic/stream-port.ts`   | `StreamPort` / `TrafficPortId`              |
| `utils/domain/traffic/resolved-port.ts` | `ResolvedPort` / `resolvedPortKey`          |
| `utils/domain/traffic/capabilities.ts`  | provider 能力表                             |
| `utils/runtime/traffic/resolver.ts`     | 逻辑端口 -> endpoint/topology               |
| `utils/runtime/traffic/session.ts`      | 端口预留、发送、抓包、串行化                |
| `utils/runtime/traffic/registry.ts`     | 按服务端 + provider 惰性创建后端            |
| `utils/runtime/config/traffic.ts`       | `streamPorts` 配置入口                      |
| `utils/adapters/traffic/**`             | Renix HTTP / http-stream-linux HTTP / codec |

## 能力声明

`TrafficCapabilities` 是发送前的保守能力表：

| provider       | transport | modifiers | fixedLength | burstGap | batchCapture |
| -------------- | --------- | --------- | ----------- | -------- | ------------ |
| `renix`        | http      | ✅        | ✅          | ✅       | ✅           |
| `scapy`        | http      | ✅        | ✅          | ✅       | ✅           |
| `stream-linux` | http      | ✅        | ✅          | ✅       | ✅           |

`TrafficSession` 在发送前校验 `modifiers` / `fixedLength`；不满足时直接抛错，
不会静默降级。`batchCapture` 对 stream-linux 表示抓包停止后通过
`GET /captures/{id}/download` 下载 pcap。

## 测试

`test/examples/stream/` 提供 141 个 `StreamPort` 收发功能用例与离线功能用例：

- `stream-basic-forwarding` / `stream-field-parse` / `stream-burst` /
  `stream-modifier` / `stream-transmit-modes` / `stream-count-assertions` /
  `stream-vlan` / `stream-multi-port` / `stream-flow-isolation` /
  `stream-frame-size` / `stream-stop-and-wait` / `stream-capture-cycle` /
  `stream-vlan-extra` / `stream-multi-port-extra` / `stream-modifier-extra`
  使用测试仪与拓扑后端验证收发数量、字段解析、发送模式、突发、递增字段、
  计数断言、VLAN、多流隔离、帧长和停止发送；`stream/` 用例统一使用
  `LinkConstraint.stream_ports_direct_links_type_1`（StreamPort.A/B 直连）；
- `stream-direct-topology.test.ts` 只验证直连拓扑结构与创建/启用，不预约流量端口；
- `stream-port-*` 使用 `test/examples/stream/support/fake-traffic.ts` 代替真实测试仪，
  覆盖令牌、配置解析、端口预约/串行化、抓包状态以及 `TestHelper` 四个流量动作。

```bash
# 离线用例
npx jest -i --config=config/jest.default-example.config.cjs \
  test/examples/stream/stream-port

# 收发包功能用例（需要测试仪 + 拓扑后端）
npx jest -i --config=config/jest.default-example.config.cjs \
  test/examples/stream --testPathIgnorePatterns='stream-port-'
```
