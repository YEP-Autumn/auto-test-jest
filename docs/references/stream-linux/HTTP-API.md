# Stream Traffic Northbound HTTP API

本文描述 `streamd` 内置 northbound 层提供的 HTTP/JSON 接口，面向设备侧流量测试控制。
契约的机器可读版本见同目录 `openapi.json`；本文以实际实现为准，并在最后列出与
OpenAPI 契约的差异。

## 1. 运行方式

`streamd` 是单进程常驻程序，engine 和 northbound HTTP/JSON 层运行在同一进程内。

```sh
streamd [--listen HOST:PORT] [--state PATH] \
         [--state-dir PATH] [--provider sw|ax|auto]
```

| 参数 | 默认值 | 说明 |
| --- | --- | --- |
| `--listen` | `127.0.0.1:8080` | HTTP 监听地址 |
| `--state` | 不持久化 | 模板和 Stream 的 JSON 状态文件 |
| `--state-dir` | 不持久化 | engine 资源状态目录 |
| `--provider` | `sw` | 数据面 provider，可用环境变量 `SL_NB_PROVIDER` |

示例：

```sh
streamd --listen 0.0.0.0:8080 \
  --state /var/lib/stream-linux/northbound-state.json \
  --state-dir /var/lib/stream-linux \
  --provider auto
```

北向层通过类型化 engine C API 调用 engine；`streamctl` 通过 `/run/streamd/cli.sock` 访问 `streamd` 的 VTY CLI server。

## 2. 基础约定

### 2.1 Base URL

支持两种前缀：

```text
http://127.0.0.1:8080/api/v1
http://127.0.0.1:8080/v1
```

路径末尾的 `/` 会被忽略；不带 `/api/v1` 或 `/v1` 前缀的路径返回 `404`。

### 2.2 内容类型

- 请求体：`application/json`
- 普通响应：`application/json`
- 错误响应：`application/problem+json`
- SSE：`text/event-stream`
- 抓包下载：`application/vnd.tcpdump.pcap`
- 请求体上限：1 MiB，超过返回 `413`

### 2.3 资源 ID

ID 由服务端生成，客户端不应解析：

| 资源 | 前缀 | 示例 |
| --- | --- | --- |
| FlowTemplate | `ft_` | `ft_1` |
| Stream | `str_` | `str_1` |
| Run | `run_` | `run_1` |
| Operation | `op_` | `op_1` |
| Capture | `cap_` | `cap_1` |

### 2.4 时间

所有时间为 UTC ISO 8601 字符串，例如：

```json
"2026-12-13T10:20:01Z"
```

### 2.5 分页

列表接口支持：

| 参数 | 说明 |
| --- | --- |
| `limit` | 每页数量，1..200，默认 50；非法值忽略 |
| `cursor` | 上一页最后一条记录的 ID；不透明 |

响应：

```json
{
  "items": [],
  "nextCursor": "str_50"
}
```

`nextCursor` 只在还有下一页时出现；未知 cursor 返回 `400`。

### 2.6 条件更新

可变资源支持 `If-Match`：

```http
If-Match: "rev-3"
```

也接受 `rev-3`、带 `W/` 的弱校验形式。格式不匹配或版本不一致返回 `412`。

### 2.7 幂等

所有 POST 请求可选携带：

```http
Idempotency-Key: <opaque-string>
```

规则：

- 同一 key、同一请求体、24 小时内重复请求，返回第一次成功响应。
- 同一 key、不同请求体，返回 `409 Conflict`。
- 最多缓存 128 个 key，成功响应（2xx）才会被缓存。

### 2.8 错误格式

```json
{
  "type": "about:blank",
  "title": "Not found",
  "status": 404,
  "detail": "port not found",
  "instance": "/api/v1/ports/eth9",
  "code": "not_found",
  "retryable": false
}
```

`retryable` 在 `429`、`502`、`504` 时为 `true`。

### 2.9 状态码

| 状态码 | 含义 |
| --- | --- |
| 200 | 成功 |
| 201 | 创建成功 |
| 202 | 异步操作已接受 |
| 204 | 删除成功，无响应体 |
| 400 | 请求参数或 JSON 非法 |
| 403 | 权限不足 |
| 404 | 资源不存在 |
| 405 | HTTP 方法不允许 |
| 409 | 状态冲突、资源被引用、幂等 key 冲突 |
| 412 | `If-Match` 版本不匹配 |
| 413 | 请求体超过 1 MiB |
| 422 | 参数超出能力/规模限制 |
| 429 | SSE 客户端过多 |
| 501 | 后端不支持该操作 |
| 502 | 引擎调用失败 |
| 504 | 引擎调用超时 |
| 507 | agent 内存资源槽位耗尽 |

---

## 3. 接口总览

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/system` | 系统信息 |
| GET | `/health/live` | 进程存活 |
| GET | `/health/ready` | 引擎就绪 |
| GET | `/capabilities` | 后端能力与限制 |
| GET | `/ports` | 端口列表 |
| GET | `/ports/{portId}` | 端口详情 |
| POST | `/ports/{portId}/open` | 打开数据面 |
| POST | `/ports/{portId}/close` | 关闭数据面 |
| POST | `/ports/{portId}/online` | 端口上线 |
| POST | `/ports/{portId}/offline` | 端口下线 |
| GET | `/ports/{portId}/statistics` | 端口统计 |
| GET | `/flow-templates` | 模板列表 |
| POST | `/flow-templates` | 创建模板 |
| GET | `/flow-templates/{templateId}` | 模板详情 |
| PUT | `/flow-templates/{templateId}` | 整体替换模板 |
| PATCH | `/flow-templates/{templateId}` | 局部更新模板 |
| DELETE | `/flow-templates/{templateId}` | 删除模板 |
| POST | `/flow-templates/{templateId}/preview` | 编码单帧预览 |
| GET | `/streams` | Stream 列表 |
| POST | `/streams` | 创建 Stream |
| GET | `/streams/{streamId}` | Stream 详情 |
| PATCH | `/streams/{streamId}` | 更新 Stream |
| DELETE | `/streams/{streamId}` | 删除 Stream |
| GET | `/streams/{streamId}/statistics` | Stream 累计统计 |
| POST | `/streams/{streamId}/statistics/clear` | 清空单个 Stream 累计统计 |
| GET | `/runs` | Run 列表 |
| POST | `/runs` | 启动 Run |
| GET | `/runs/{runId}` | Run 详情 |
| POST | `/runs/{runId}/stop` | 停止 Run |
| POST | `/runs/{runId}/pause` | 暂停 Run |
| POST | `/runs/{runId}/resume` | 恢复 Run |
| GET | `/runs/{runId}/statistics` | Run 统计 |
| GET | `/operations/{operationId}` | 操作详情 |
| GET | `/captures` | 抓包列表 |
| POST | `/captures` | 创建抓包 |
| GET | `/captures/{captureId}` | 抓包详情 |
| DELETE | `/captures/{captureId}` | 删除抓包 |
| POST | `/captures/{captureId}/start` | 启动抓包 |
| POST | `/captures/{captureId}/stop` | 停止抓包 |
| GET | `/captures/{captureId}/download` | 下载 pcap |
| GET | `/statistics` | 统计快照 |
| POST | `/statistics/clear` | 清空统计历史 |
| GET | `/statistics/events` | 统计 SSE |
| GET | `/events` | 生命周期 SSE |

---

## 4. 系统接口

### 4.1 `GET /system`

```json
{
  "name": "streamd-agent",
  "version": "0.1.0",
  "apiVersion": "v1",
  "uptimeMs": 123456,
  "backends": [
    {
      "id": "engine",
      "kind": "linux",
      "status": "ready",
      "version": "0.1.0"
    }
  ]
}
```

`status` 为 `ready` 或 `unavailable`。

### 4.2 `GET /health/live`

始终返回 `200`：

```json
{ "status": "ok" }
```

### 4.3 `GET /health/ready`

引擎可连接时 `200`：

```json
{ "status": "ok" }
```

引擎不可用时 `503`：

```json
{
  "status": "error",
  "detail": "traffic backend unavailable"
}
```

### 4.4 `GET /capabilities`

```json
{
  "backends": [
    {
      "id": "engine",
      "features": [
        "port",
        "port.stats",
        "capture.pcap",
        "statistics.events",
        "template.preview",
        "events.lifecycle"
      ],
      "limits": {
        "maxStreamsPerPort": 4096
      }
    }
  ]
}
```

`limits` 只在引擎 Hello 成功时出现。

---

## 5. 端口接口

### 5.1 `GET /ports`

查询参数：

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `limit` | int | 分页数量 |
| `cursor` | string | 分页游标 |
| `state` | string | `closed` / `down` / `up` / `error` |
| `includeAll` | bool | `true` / `1` / `yes` 时包含未注册端口 |

```json
{
  "items": [
    {
      "id": "eth1",
      "name": "eth1",
      "backend": "engine",
      "kind": "physical",
      "adminState": "up",
      "operState": "up",
      "dataPath": "open",
      "link": true,
      "mtu": 1500,
      "speedMbps": 10000,
      "mac": "00:11:22:33:44:55",
      "capabilities": {
        "features": [
          "port",
          "port.stats",
          "capture.pcap",
          "statistics.events"
        ]
      }
    }
  ],
  "nextCursor": "eth1"
}
```

端口字段说明：

| 字段 | 说明 |
| --- | --- |
| `id` / `name` | Linux 接口名 |
| `backend` | 固定为 `engine` |
| `kind` | 固定为 `physical` |
| `adminState` | `up` / `down` |
| `operState` | `closed` / `down` / `up` / `unknown` |
| `dataPath` | `open` / `closed` |
| `link` | 链路是否 up |
| `mtu` | MTU |
| `speedMbps` | 速率 |
| `mac` | MAC 地址 |

### 5.2 `GET /ports/{portId}`

返回单个端口对象，结构同上。

### 5.3 端口动作

```http
POST /ports/{portId}/open
POST /ports/{portId}/close
POST /ports/{portId}/online
POST /ports/{portId}/offline
```

均返回更新后的端口对象。

### 5.4 `GET /ports/{portId}/statistics`

```json
{
  "portId": "eth3",
  "asOf": "2026-12-13T10:20:01Z",
  "statsSource": "ax",
  "speedMbps": 1000,
  "tx": {
    "frames": 1000,
    "bytes": 128000,
    "frameRate": 1000.0,
    "byteRate": 128000.0,
    "bitRate": 1024000.0,
    "lineRate": 1184000.0,
    "utilization": 0.1184
  },
  "rx": {
    "frames": 998,
    "bytes": 127744,
    "frameRate": 998.0,
    "byteRate": 127744.0,
    "bitRate": 1021952.0,
    "lineRate": 1181632.0,
    "utilization": 0.1181632
  },
  "errors": {
    "fcs": 0
  }
}
```

端口统计字段：

| 字段 | 说明 |
| --- | --- |
| `statsSource` | 统计来源：`ax` 表示 AX 硬件端口计数，`linux` 表示 Linux netdev/AF_PACKET 计数 |
| `speedMbps` | 端口当前协商速率 |
| `frames` / `bytes` | 累计帧数 / L2 字节数 |
| `frameRate` | 帧速率 fps |
| `byteRate` | L2 数据字节速率 Bps，不含线路开销 |
| `bitRate` | L2 数据比特速率 bps，`byteRate * 8` |
| `lineRate` | L1 线路速率 bps，包含 20B/帧开销 |
| `utilization` | `lineRate / (speedMbps * 1e6) * 100`，百分比 |

AX 模式下端口计数来自 AX 硬件；接收端口没有 TX 流时使用该端口的 RX flow 统计聚合，并根据流的帧长估算 RX 字节数。SW 模式下端口计数来自 Linux 接口计数。

`windowMs` 参数目前在实现中未使用，保留为契约兼容字段。

---

## 6. FlowTemplate 接口

FlowTemplate 描述“要构造什么报文”。模板只保存配置，不绑定端口和速率。

### 6.1 创建请求

```http
POST /flow-templates
```

```json
{
  "name": "udp-64",
  "layers": [
    {
      "protocol": "ethernet",
      "fields": {
        "dst": "00:11:22:33:44:55",
        "src": "66:77:88:99:aa:bb",
        "ethertype": 2048
      }
    },
    {
      "protocol": "ipv4",
      "fields": {
        "src": "10.0.0.1",
        "dst": "10.0.0.2",
        "ttl": 64,
        "proto": 17
      }
    },
    {
      "protocol": "udp",
      "fields": {
        "srcPort": 1234,
        "dstPort": 5678
      }
    }
  ],
  "length": {
    "mode": "fixed",
    "fixed": 64
  }
}
```

响应 `201`：

```json
{
  "id": "ft_1",
  "name": "udp-64",
  "layers": [],
  "length": {
    "mode": "fixed",
    "fixed": 64
  },
  "revision": 1,
  "createdAt": "2026-12-13T10:20:01Z",
  "updatedAt": "2026-12-13T10:20:01Z"
}
```

响应会保留请求中的全部业务字段，并补充 `id`、`revision`、`createdAt`、`updatedAt`。

### 6.2 模板字段

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `name` | 是 | 模板名 |
| `layers` | 是 | 1..16 个协议层 |
| `length` | 否 | 帧长策略 |
| `payload` | 否 | 载荷策略 |
| `signature` | 否 | 流签名 |
| `errorInjection` | 否 | 错误注入 |

#### `layers`

每个层：

```json
{
  "protocol": "ipv4",
  "fields": {
    "src": "10.0.0.1",
    "dst": "10.0.0.2",
    "ttl": 64
  },
  "options": [
    { "type": 7, "data": "040a000001" }
  ]
}
```

- `protocol` 或 `proto` 必填。
- `fields` 为字段名到值的映射；字段名支持 camelCase，agent 会转换为引擎的 snake_case。
- `options` 可选，支持对象或数组形式，用于 IPv4/TCP 等选项。
- 支持的协议名由引擎决定，常用包括：
  `ethernet`/`eth`、`vlan`、`ipv4`、`ipv6`、`tcp`、`udp`、`arp`、`icmp`、
  `icmpv6`、`gre`、`mpls`、`dot3`、`llc`、`snap`、`snmp`、`vxlan`、`gtpu`、
  `pppoe`、`lldp`、`lacp`、`stp`、`dhcp`、`dhcpv6`、`igmp`。
- 实际可发送能力取决于引擎版本和 provider。

字段值可以是标量，也可以带 modifier：

```json
{
  "ttl": {
    "value": 64,
    "modifier": {
      "mode": "increment",
      "scope": "frame",
      "start": 64,
      "step": 1,
      "count": 16,
      "seed": 1
    }
  }
}
```

modifier 字段：

| 字段 | 说明 |
| --- | --- |
| `mode` | `fixed` / `increment` / `decrement` / `random` / `list` |
| `scope` | `frame` / `burst` / `stream`，默认 `frame` |
| `start` | 起始值 |
| `end` | 结束值，`random` 模式的上界 |
| `step` | 步长 |
| `count` | 次数/取值范围 |
| `list` | 列表值 |
| `seed` | 随机种子 |

逐帧递增、递减、随机或轮换字段时使用 `scope: frame`。AX 后端只支持
`scope: frame`，且不支持 `list`、`mask`、`seed`。
需要按 burst 或 stream 变化时显式传 `scope: burst` 或 `scope: stream`。

字段值也可以显式表示原始字节：

```json
{
  "src": { "raw": "0x0a000001" },
  "community": { "custom": "dGVzdDAx" },
  "id": { "u64": 42 }
}
```

| 形式 | 说明 |
| --- | --- |
| `value` | 普通标量值，可继续带 `modifier` |
| `u64` | 整数形式的值 |
| `raw` | 十六进制（可带 `0x`，也接受 `aa:bb:cc` 分组形式），或 base64 编码的原始字节 |
| `custom` | base64 编码的原始字节，也接受十六进制 |

`raw` / `custom` 适合 MAC、IPv4、IPv6、SNAP OUI、DHCP chaddr 等字节型字段。
SNAP OUI 可以写 `{"raw": "00:00:00"}` 或 `{"raw": "000000"}`，SNAP PID 用
`pid` 字段指定；未显式指定 PID 时按上层协议的 ethertype 自动填写。
modifier 的 `start`、`step`、`end`、`list` 同样支持这些形式。

#### `length`

```json
{ "mode": "fixed", "fixed": 64 }
```

| mode | 字段 |
| --- | --- |
| `fixed` | `fixed` |
| `increment` | `min`、`max`、`step` |
| `decrement` | `min`、`max`、`step` |
| `random` | `min`、`max` |
| `imix` | `imix: [{ "bytes": 64, "weight": 1 }, ...]`，最多 16 项 |

#### `payload`

```json
{
  "mode": "custom",
  "bytes": "AAECAwQ="
}
```

| mode | 说明 |
| --- | --- |
| `constant` | 当前实现忽略 |
| `cycle` / `increment` / `decrement` / `random` / `prbs` | 使用 `value`、`seed` |
| `custom` / `blob` | `bytes` 为 base64 编码的原始载荷 |

#### `signature`

```json
{
  "mode": "8b",
  "position": "tail",
  "streamId": 1
}
```

| mode | 说明 |
| --- | --- |
| `none` | 不插入签名 |
| `8b` | 8 字节签名 |
| `12b` | 12 字节签名 |

`position` 可为 `head`、`tail`、`offset`。

#### `errorInjection`

```json
{
  "type": "crc",
  "count": 1,
  "interval": 100
}
```

`type` 可为 `crc`、`undersize`、`oversize`、`vlanMalformed`、`ipv4Checksum`、
`ttlZero`、`ipOption`。

### 6.3 其他模板接口

```http
GET    /flow-templates?limit=50&cursor=ft_10
GET    /flow-templates/{templateId}
PUT    /flow-templates/{templateId}
PATCH  /flow-templates/{templateId}
DELETE /flow-templates/{templateId}
```

- `PUT` 整体替换，`PATCH` JSON merge。
- 更新和删除支持 `If-Match`。
- 模板被 Stream 引用时删除返回 `409`。
- 删除成功返回 `204`。

### 6.4 `POST /flow-templates/{templateId}/preview`

请求体可选：

```json
{ "frameIndex": 0 }
```

响应：

```json
{
  "frame": "AAECAwQFBgcICQ==",
  "frameLength": 64
}
```

`frame` 是 base64 编码的完整以太网帧。

### 6.5 `custom` / `raw` 层

只需要在 `layers` 末尾加一个 `protocol: "custom"`（或 `"raw"`）层，并给出
`payload` 即可。payload 会作为前面协议头之后的原始字节写入；若帧长大于协议头加
payload 的长度，超出部分作为 Ethernet 尾部 padding 补零，IPv4 totalLen / UDP len
保持原始长度。

```json
{
  "name": "custom-simple",
  "layers": [
    {
      "protocol": "ethernet",
      "fields": {
        "src": "66:77:88:99:aa:bb",
        "dst": "00:11:22:33:44:55",
        "ethertype": 34997
      }
    },
    {
      "protocol": "custom",
      "payload": "0xdeadbeef"
    }
  ],
  "length": { "mode": "fixed", "fixed": 64 }
}
```

编码结果：

```text
ethernet + 88b5 + deadbeef + padding...
```

规则：

- `protocol` 可以是 `custom` 或 `raw`。
- `payload` 可以是十六进制（可带 `0x`）或 base64；也接受 `data` / `bytes` 作为别名。
- `custom` 层必须是最后一层；后面还有协议层会返回 `400`。
- 不要同时使用 `custom` 层和模板根部的 `payload`，二者只能选一个。
- 自定义层的协议号由前一层决定：Ethernet/VLAN 的 `ethertype` 自己填。
- 如果需要带字段的自定义协议头，而不是纯 payload，使用普通协议层或
  `templateString`。

---

## 7. Stream 接口

Stream 把模板绑定到端口，并指定速率和发送策略。

### 7.1 创建请求

```http
POST /streams
```

```json
{
  "name": "udp-64-eth1",
  "portId": "eth1",
  "templateId": "ft_1",
  "rate": {
    "value": 100,
    "unit": "percent",
    "basis": "port"
  },
  "transmit": {
    "mode": "burst",
    "framesPerBurst": 1,
    "burstCount": 1000,
    "burstGapMs": 1,
    "durationMs": 0
  }
}
```

响应 `201`：

```json
{
  "id": "str_1",
  "name": "udp-64-eth1",
  "portId": "eth1",
  "templateId": "ft_1",
  "rate": {
    "value": 100.0,
    "unit": "percent",
    "basis": "port"
  },
  "transmit": {
    "mode": "burst",
    "framesPerBurst": 1,
    "burstCount": 1000,
    "burstGapMs": 1,
    "durationMs": 0
  },
  "revision": 1,
  "createdAt": "2026-12-13T10:20:01Z",
  "updatedAt": "2026-12-13T10:20:01Z"
}
```

### 7.2 字段说明

#### `rate`

| 字段 | 说明 |
| --- | --- |
| `value` | 速率值 |
| `unit` | `pps` / `bps` / `percent` / `bytesPerSecond` |
| `basis` | `port` / `stream` |

#### `transmit`

| 字段 | 说明 |
| --- | --- |
| `mode` | `continuous` / `burst` / `time` |
| `framesPerBurst` | 每组帧数 |
| `burstCount` | 组数 |
| `burstGapMs` | 组间空闲，毫秒 |
| `durationMs` | 发送时长，`time` 模式使用 |

当前 HTTP agent 不支持 `step` 模式；需要固定帧数时使用 `burst`，例如
`framesPerBurst=1`、`burstCount=N`。

### 7.3 其他 Stream 接口

```http
GET    /streams?limit=50&cursor=str_10&portId=eth1
GET    /streams/{streamId}
PATCH  /streams/{streamId}
DELETE /streams/{streamId}
```

- 更新支持 `If-Match`。
- 删除成功返回 `204`。
- 创建/更新时会校验引用的模板存在。

### 7.4 `GET /streams/{streamId}/statistics`

```json
{
  "streamId": "str_1464",
  "txPort": "eth3",
  "rxPorts": ["eth4"],
  "tx": {
    "frames": 2390141,
    "bytes": 305938176,
    "frameRate": 821036.75,
    "byteRate": 105092576.5,
    "bitRate": 840740612.0,
    "lineRate": 972106492.0
  },
  "rx": {
    "frames": 2390172,
    "bytes": 305942016,
    "frameRate": 821035.75,
    "byteRate": 105092576.0,
    "bitRate": 840740608.0,
    "lineRate": 972106332.0,
    "ports": [
      { "portId": "eth4", "frames": 2390172 }
    ]
  },
  "loss": { "frames": 0, "rate": 0.0 },
  "latency": {
    "minUs": 0,
    "maxUs": 0,
    "avgUs": 0,
    "p50Us": 0,
    "p99Us": 0
  },
  "jitterUs": 0,
  "unsupported": ["latency", "jitterUs"]
}
```

流统计字段：

| 字段 | 说明 |
| --- | --- |
| `txPort` | 发送端口 |
| `rxPorts` | 实际收到该流帧的接收端口列表 |
| `rx.ports` | 按接收端口拆分的 RX 帧数明细 |
| `tx/rx.frameRate` | 服务端按固定采样窗口计算的 fps |
| `tx/rx.byteRate` | L2 字节速率 Bps |
| `tx/rx.bitRate` | L2 比特速率 bps |
| `tx/rx.lineRate` | L1 线路速率 bps；AX 下 RX 无字节统计时按帧速率和帧长估算 |
| `loss` | 丢包帧数和丢包率（百分比） |

流统计按 Stream 累计保存，不会因为 Run 停止而清空：每次 Run 结束时，本次 Run 的最终流统计会累加到对应 Stream 的历史累计值中，再次运行同一 Stream 会继续累加。Run 运行中速率由服务端维护基线并计算，最小更新窗口约 100ms；Run 停止后速率归零，累计帧数、字节数、丢包、延迟与 `rx.ports[]` 保留。累计统计会随 agent 状态文件持久化，重启 `streamd` 后仍然保留，直到显式清空。

AX 下 `rx.bytes` 按接收帧数 × 固定帧长估算，`rx.ports[]` 按物理接收端口给出帧数。

`unsupported` 表示当前 provider 无法提供的字段，例如 AX 后端的
`latency`、`jitterUs`。

清空单个 Stream 累计统计：

```http
POST /api/v1/streams/{streamId}/statistics/clear
```

也支持 `DELETE /api/v1/streams/{streamId}/statistics`。成功后累计计数归零，Stream 配置和当前正在运行的 Run 不受影响。

---

## 8. Run 接口

### 8.1 `POST /runs`

```http
POST /runs
Idempotency-Key: demo-run-1
```

```json
{
  "name": "r1",
  "streamIds": ["str_1"],
  "durationMs": 1000
}
```

响应 `202`：

```json
{
  "runId": "run_1",
  "operationId": "op_1",
  "run": {
    "id": "run_1",
    "name": "r1",
    "state": "running",
    "streamIds": ["str_1"],
    "durationMs": 1000,
    "createdAt": "2026-12-13T10:20:01Z",
    "startedAt": "2026-12-13T10:20:01Z",
    "txFrames": 0,
    "rxFrames": 0
  }
}
```

规则：

- `streamIds` 必填，1..64 项。
- 创建 Run 前会自动打开 Stream 使用的端口。
- 同一端口上的多个 Stream 必须使用相同的 rate/transmit。
- `durationMs=0` 表示不按时间自动停止。

### 8.2 Run 状态

| 状态 | 说明 |
| --- | --- |
| `pending` | 尚未启动/未知 |
| `running` | 发送中 |
| `paused` | 已暂停 |
| `stopped` | 已停止 |
| `failed` | 失败 |

当前 HTTP 实现不会返回 `starting`、`stopping`。

### 8.3 Run 列表与详情

```http
GET /runs?limit=50&cursor=run_10&state=running
GET /runs/{runId}
```

Run 对象：

```json
{
  "id": "run_1",
  "name": "r1",
  "state": "running",
  "streamIds": ["str_1"],
  "durationMs": 1000,
  "createdAt": "2026-12-13T10:20:01Z",
  "startedAt": "2026-12-13T10:20:01Z",
  "stoppedAt": "2026-12-13T10:20:02Z",
  "txFrames": 1000,
  "rxFrames": 998,
  "error": null
}
```

`GET /runs/{runId}` 会向引擎刷新状态；`GET /runs` 返回 agent 保存的状态，
可能略滞后。

### 8.4 Run 动作

```http
POST /runs/{runId}/stop
POST /runs/{runId}/pause
POST /runs/{runId}/resume
```

响应 `202`：

```json
{ "operationId": "op_2" }
```

当前实现中这些操作是同步调用引擎，但响应仍使用 `202` 语义。

### 8.5 `GET /runs/{runId}/statistics`

```json
{
  "runId": "run_1",
  "state": "running",
  "elapsedMs": 1000,
  "streams": [
    {
      "streamId": "str_1",
      "txPort": "eth3",
      "rxPorts": ["eth4"],
      "tx": { "frames": 1000, "bytes": 128000, "frameRate": 1000.0, "byteRate": 128000.0, "bitRate": 1024000.0, "lineRate": 1184000.0 },
      "rx": { "frames": 998, "bytes": 127744, "frameRate": 998.0, "byteRate": 127744.0, "bitRate": 1021952.0, "lineRate": 1181632.0, "ports": [{ "portId": "eth4", "frames": 998 }] },
      "loss": { "frames": 2, "rate": 0.2 },
      "latency": {
        "minUs": 10,
        "maxUs": 80,
        "avgUs": 30,
        "p50Us": 28,
        "p99Us": 75
      },
      "jitterUs": 2,
      "unsupported": ["latency", "jitterUs"]
    }
  ]
}
```

---

Run 停止后，引擎保留该 Run 的最终流统计快照，`GET /runs/{runId}/statistics` 仍可读取最终值，直到统计历史被清空或历史记录被淘汰。

## 9. Operation 接口

### `GET /operations/{operationId}`

```json
{
  "id": "op_1",
  "type": "run.start",
  "state": "succeeded",
  "resource": {
    "type": "run",
    "id": "run_1"
  },
  "createdAt": "2026-12-13T10:20:01Z",
  "updatedAt": "2026-12-13T10:20:01Z"
}
```

可能的 `type`：

```text
run.start
run.stop
run.pause
run.resume
```

当前实现的操作状态只有 `succeeded`；失败会在响应中返回错误，或通过 Run 的
`error` 字段体现。

---

## 10. Capture 接口

### 10.1 `POST /captures`

```json
{
  "name": "cap-eth2",
  "portId": "eth2",
  "limits": {
    "maxFrames": 65536,
    "maxBytes": 4194304,
    "snaplen": 16000
  },
  "bufferMode": "wrap"
}
```

响应 `201`：

```json
{
  "id": "cap_1",
  "name": "cap-eth2",
  "portId": "eth2",
  "state": "idle",
  "createdAt": "2026-12-13T10:20:01Z"
}
```

字段：

| 字段 | 说明 |
| --- | --- |
| `name` | 必填 |
| `portId` | 必填 |
| `limits.maxFrames` | 最大帧数 |
| `limits.maxBytes` | 最大字节数 |
| `limits.snaplen` | 每帧最大抓取长度 |
| `bufferMode` | `stop` / `wrap` |

### 10.2 抓包生命周期

```http
POST /captures/{captureId}/start
POST /captures/{captureId}/stop
GET  /captures/{captureId}
GET  /captures?limit=50&cursor=cap_10&portId=eth2
DELETE /captures/{captureId}
```

- `start` 后状态为 `running`。
- `stop` 后状态为 `completed`。
- 删除成功返回 `204`。
- `state` 当前实际值为 `idle`、`running`、`completed`。

### 10.3 `GET /captures/{captureId}/download`

返回 pcap 文件：

```http
HTTP/1.1 200 OK
Content-Type: application/vnd.tcpdump.pcap
Cache-Control: no-store
```

抓包仍在 `running` 时下载返回 `409`。HTTP 实现没有单独的
`ResetParser`、`ReadByIndex`、`ReadRange` 接口；需要读取帧时使用 pcap 下载。

---

## 11. 统计接口

### 11.1 `GET /statistics`

查询参数：

| 参数 | 说明 |
| --- | --- |
| `include` | 逗号分隔：`ports,streams,runs`；为空表示全部 |
| `portIds` | 逗号分隔的端口 ID |
| `streamIds` | 逗号分隔的 Stream ID |

响应：

```json
{
  "seq": 42,
  "timestamp": "2026-12-13T10:20:01Z",
  "ports": [
    {
      "portId": "eth3",
      "asOf": "2026-12-13T10:20:01Z",
      "statsSource": "ax",
      "speedMbps": 1000,
      "link": true,
      "tx": {
        "frames": 2390141,
        "bytes": 305938176,
        "frameRate": 821036.75,
        "byteRate": 105092576.5,
        "bitRate": 840740612.0,
        "lineRate": 972106492.0,
        "utilization": 97.21
      },
      "rx": {
        "frames": 0,
        "bytes": 0,
        "frameRate": 0.0,
        "byteRate": 0.0,
        "bitRate": 0.0,
        "lineRate": 0.0,
        "utilization": 0.0
      },
      "errors": {
        "fcs": 0
      }
    }
  ],
  "streams": [
    {
      "streamId": "str_1464",
      "txPort": "eth3",
      "rxPorts": ["eth4"],
      "tx": { "frames": 2390141, "bytes": 305938176, "frameRate": 821036.75, "byteRate": 105092576.5, "bitRate": 840740612.0, "lineRate": 972106492.0 },
      "rx": { "frames": 2390172, "bytes": 305942016, "frameRate": 821035.75, "byteRate": 105092576.0, "bitRate": 840740608.0, "lineRate": 972106332.0, "ports": [{ "portId": "eth4", "frames": 2390172 }] },
      "loss": { "frames": 0, "rate": 0.0 },
      "latency": {
        "minUs": 0,
        "maxUs": 0,
        "avgUs": 0,
        "p50Us": 0,
        "p99Us": 0
      },
      "jitterUs": 0
    }
  ],
  "runs": [
    {
      "runId": "run_1",
      "state": "running",
      "elapsedMs": 1000,
      "streams": []
    }
  ]
}
```

说明：

- `/statistics` 是统一的 telemetry 快照，端口、流、Run 共享同一个 `seq` 和 `timestamp`。
- `streams[]` 包含所有已配置 Stream 的累计统计；未运行过的 Stream 或清空后的 Stream 显示为零值。Run 结束后流累计统计仍保留，并随多次 Run 持续累加。
- 后台线程约每秒生成快照供 SSE 使用；`GET /statistics` 会同步刷新当前快照；端口和流的 `frameRate` / `byteRate` / `bitRate` / `lineRate` / `utilization` 均由服务端统一计算，前端不需要自己维护基线。
- `ports[].statsSource` 区分 AX 硬件计数和 Linux netdev 计数。
- `streams[].rxPorts` 和 `streams[].rx.ports[]` 提供接收端口归属；AX 模式下按物理接收端口分别统计。
- `runs[].streams` 当前为空数组；需要 Run 内 Stream 明细时使用
  `GET /runs/{runId}/statistics`。
- `seq` 是快照序号；服务刚启动尚无快照时返回 `seq=0` 和空数组。

### 11.2 `POST /statistics/clear`

清空统计历史：

```http
POST /api/v1/statistics/clear
```

响应 `200`：

```json
{
  "cleared": true
}
```

也支持 `DELETE /api/v1/statistics`。

语义：

- 清空所有 Stream 的累计统计历史，以及引擎保存的已停止 Run 的流统计快照；
- 清空后 `GET /streams/{streamId}/statistics` 与 `/statistics` 中的流累计计数归零；
- Stream 配置、端口配置和正在运行的 Run 不会被删除；正在运行的 Run 停止后仍会将其本次统计累加进历史；
- 端口统计来自硬件/Linux 实时计数，不受该接口影响；
- 清空操作会同步持久化到状态文件。

---

## 12. Server-Sent Events

### 12.1 `GET /statistics/events`

```http
GET /api/v1/statistics/events?intervalMs=1000&include=ports,streams,runs
Accept: text/event-stream
Last-Event-ID: 41
```

响应头：

```text
Content-Type: text/event-stream
Cache-Control: no-cache
Connection: keep-alive
```

连接建立后先发送：

```text
retry: 2000
```

随后周期性发送：

```text
event: snapshot
id: 42
data: {"seq":42,"timestamp":"...","ports":[],"streams":[],"runs":[]}
```

没有快照数据时发送心跳：

```text
: ping
```

参数：

| 参数 | 说明 |
| --- | --- |
| `intervalMs` | 100..60000，默认 1000 |
| `include` | `ports,streams,runs` |
| `portIds` | 逗号分隔 |
| `streamIds` | 逗号分隔 |
| `Last-Event-ID` | 设置客户端下一个事件 id |

统计 SSE 的 `id` 是客户端本地序号，不是服务端历史快照编号；
`Last-Event-ID` 只影响后续编号，不会补发历史快照。

并发上限 64，超过返回 `429`。

### 12.2 `GET /events`

```http
GET /api/v1/events?types=run.state,capture.state,operation.state
Accept: text/event-stream
Last-Event-ID: 100
```

事件示例：

```text
event: run.state
id: 101
data: {"runId":"run_1","state":"running","at":"2026-12-13T10:20:01Z"}

event: capture.state
id: 102
data: {"captureId":"cap_1","state":"running","at":"2026-12-13T10:20:02Z"}

event: operation.state
id: 103
data: {"operationId":"op_1","type":"run.start","state":"succeeded","at":"..."}
```

- 事件环形缓冲 256 条。
- 客户端可用 `Last-Event-ID` 从环形缓冲恢复。
- 每 15 秒发送 `: ping`。
- 并发上限 64，超过返回 `429`。

---

## 13. 典型流程

### 13.1 创建模板并发送

```sh
curl -s -X POST http://127.0.0.1:8080/api/v1/flow-templates \
  -H 'Content-Type: application/json' \
  -d '{
    "name": "udp-64",
    "layers": [
      { "protocol": "ethernet", "fields": { "dst": "00:11:22:33:44:55", "src": "66:77:88:99:aa:bb", "ethertype": 2048 } },
      { "protocol": "ipv4", "fields": { "src": "10.0.0.1", "dst": "10.0.0.2", "ttl": 64, "proto": 17 } },
      { "protocol": "udp", "fields": { "srcPort": 1234, "dstPort": 5678 } }
    ],
    "length": { "mode": "fixed", "fixed": 64 }
  }'
```

```sh
curl -s -X POST http://127.0.0.1:8080/api/v1/streams \
  -H 'Content-Type: application/json' \
  -d '{
    "name": "udp-64-eth1",
    "portId": "eth1",
    "templateId": "ft_1",
    "rate": { "value": 100, "unit": "percent", "basis": "port" },
    "transmit": { "mode": "burst", "framesPerBurst": 1, "burstCount": 1000, "burstGapMs": 1 }
  }'
```

```sh
curl -s -X POST http://127.0.0.1:8080/api/v1/runs \
  -H 'Content-Type: application/json' \
  -H 'Idempotency-Key: demo-run-1' \
  -d '{ "name": "r1", "streamIds": ["str_1"], "durationMs": 1000 }'
```

### 13.2 抓包

```sh
curl -s -X POST http://127.0.0.1:8080/api/v1/captures \
  -H 'Content-Type: application/json' \
  -d '{
    "name": "cap-eth2",
    "portId": "eth2",
    "limits": { "maxFrames": 65536, "maxBytes": 4194304 },
    "bufferMode": "wrap"
  }'

curl -s -X POST http://127.0.0.1:8080/api/v1/captures/cap_1/start
curl -s -X POST http://127.0.0.1:8080/api/v1/captures/cap_1/stop
curl -s -o cap.pcap http://127.0.0.1:8080/api/v1/captures/cap_1/download
```

### 13.3 查看统计

```sh
curl -s 'http://127.0.0.1:8080/api/v1/statistics?include=ports,streams,runs'
curl -N 'http://127.0.0.1:8080/api/v1/statistics/events?intervalMs=1000'
curl -N 'http://127.0.0.1:8080/api/v1/events?types=run.state'
```

---

## 14. 与 `openapi.json` 的差异

以下是当前实现与同目录 OpenAPI 契约的主要差异，使用前需注意：

| 项目 | OpenAPI | 当前实现 |
| --- | --- | --- |
| `GET /field-catalog` | 定义 | 未实现 |
| `POST /operations/{id}/cancel` | 定义 | 未实现 |
| `GET /ports` 的 `includeAll` | 未定义 | 已支持 |
| 端口统计 `windowMs` | 定义 | 未使用 |
| Capture 响应 `limits` / `bufferMode` | 定义 | 未返回 |
| Capture 状态 | `idle/running/stopping/completed/failed` | 实际 `idle/running/completed` |
| Run 状态 | `pending/starting/running/paused/stopping/stopped/failed` | 实际 `pending/running/paused/stopped/failed` |
| Operation 状态 | `pending/running/succeeded/failed/cancelled` | 实际 `succeeded` |
| `TransmitSpec.mode` | 包含 `step` | 仅支持 `continuous/burst/time` |
| `Modifier.end` | 定义 | agent 下发 |
| `Modifier.scope` | 定义 | 支持 `frame/burst/stream`，默认 `frame` |
| 抓包读取 | 可用 `ReadByIndex` / `ReadRange` | HTTP 只提供 pcap 下载 |
| 错误码 `501` | 未列出 | `SL_E_NOTSUP` 映射为 `501` |
| `507` | 未列出 | agent 资源槽位耗尽时返回 |

如果需要完整的资源级能力（`stream_template`、`stream_channel`、
`load_profile`、`stream_port_config`、`ReadByIndex`、`ResetParser` 等），
应使用引擎控制面或 gRPC gateway，而不是当前 HTTP agent。
