# traffic adapters：流量后端实现

测试组件只依赖 `TrafficBackend`（`utils/contracts/traffic-backend.ts`），
报文统一用 `utils/domain/packet/model.ts` 的 `PacketBuilder` 描述，
编码/传输由具体后端负责。

> 测试侧通过 `utils/runtime/traffic` 的 `TrafficSession` 使用这些后端：
> 它按逻辑端口的 provider（`renix` / `scapy` / `stream-linux`）路由，
> `StreamPort.A` 会自动解析成对应后端的地址。详见 `utils/runtime/traffic/README.md`。

```
PacketBuilder -> PacketSpec
                    │
             TrafficBackend
        ┌───────────┴────────────┐
 RenixHttpBackend          HttpStreamLinuxBackend
 (codec/thrift/renix)      (http-stream-linux/* + codec/http-stream-linux/layers)
```

stream-linux 使用 `http-stream-linux` 的 HTTP/JSON 控制面（契约见 `docs/references/stream-linux/HTTP-API.md`），
不再依赖 gRPC / proto。

```text
utils/adapters/traffic/http-stream-linux/
├── backend.ts   TrafficBackend 门面（端口 / 发送 / run 生命周期）
├── client.ts    axios：baseURL、鉴权头、problem+json、超时、幂等 key、重试
├── template.ts  PacketSpec -> FlowTemplate（layers / length / payload）
├── stream.ts    rate / transmit 映射
├── run.ts       RunManager / TransmitHandle / 轮询 / 临时资源清理
├── capture.ts   CaptureManager / pcap 下载
├── types.ts     HTTP DTO
└── errors.ts    HTTP status / problem+json -> HttpStreamLinuxError
```

共享 codec：

```text
utils/adapters/traffic/codec/
├── http-stream-linux/layers.ts  PacketSpec -> HTTP layers / 字段 modifier
├── frame/decode.ts  抓包原始帧 -> PacketLayer
├── pcap.ts          经典 pcap 解析
├── snmp.ts          SNMP v1/v2c BER 编码（作为 payload 发送）
└── thrift/renix.ts  Renix / Scapy thrift 编解码
```

## 后端选择

日常由 `utils/runtime/config/traffic.ts` 的 `streamPorts` 指定每个端口的
`provider`。

`http-stream-linux` 参数在 `config/env/default.json` 的
`traffic.backends.httpStreamLinux` 中配置：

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

`baseUrl` 可带 `/api/v1` 或 `/v1` 前缀；`token` 非空时以 `Authorization:
Bearer <token>` 发送。

请求超时（30s）、调试日志、抓包限制（`maxFrames` / `maxBytes` / `snaplen` /
`bufferMode`）属于适配器内部默认值，统一定义在
`utils/adapters/traffic/http-stream-linux/settings.ts`，不通过配置暴露。

### 多 HTTP 服务端

`traffic.backends.httpRenix` 是默认的信而泰 HTTP 服务端；端口可以用
`traffic.ports[].httpRenix` 覆盖其中任意字段。只写 `baseUrl` 时，
`username/password` 仍继承全局配置：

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
      }
    ]
  }
}
```

`httpRenix` 覆盖只对 renix / scapy 生效；stream-linux 使用全局
`traffic.backends.httpStreamLinux`。

## HTTP API 映射

| 框架语义                | http-stream-linux 接口                                                                           |
| ----------------------- | --------------------------------------------------------------------------------------- |
| `init()`                | `GET /system`、`GET /health/ready`、`GET /capabilities`                                 |
| `reservePort()`         | `GET /ports/{portId}` + `POST /ports/{portId}/open` + `POST /ports/{portId}/online`     |
| `releasePort()`         | 停止发送 / 释放 capture + `POST /ports/{portId}/offline` + `POST /ports/{portId}/close` |
| `startCapture()`        | `POST /captures` -> `POST /captures/{id}/start`                                         |
| `stopCapture()`         | `POST /captures/{id}/stop`                                                              |
| `readCapture()`         | `GET /captures/{id}/download` + `codec/pcap`                                            |
| `startTransmit()`       | `POST /flow-templates` -> `POST /streams` -> `POST /runs`                               |
| `TransmitHandle.wait()` | 轮询 `GET /runs/{runId}`                                                                |
| `stopTransmit()`        | `POST /runs/{runId}/stop` + 删除 Stream / FlowTemplate                                  |

> 实测：`POST /ports/{id}/open` 只打开数据面，`adminState` 仍是 `down`；
> 必须再 `POST /ports/{id}/online` 才能收发报文。自然结束的 Run 也需要
> `POST /runs/{id}/stop` 才会释放引擎槽位。

### 发送语义（异步）

`sendPacket()` 默认只保证 **Run 已启动**，不等待发送完成：

```ts
await backend.sendPacket(port, spec, {
  transmit: { mode: TransmitMode.STEP, param: { step_count: 1000 } },
});
```

需要等待完成时：

```ts
await backend.sendPacket(port, spec, { wait: true, timeoutMs: 30000 });
```

或者使用 handle：

```ts
const handle = await backend.startTransmit(port, spec, options);
await handle.wait(30000); // 等待并清理 template/stream
await handle.stop(); // 提前停止
const state = await handle.state();
```

`PacketSender` 的默认策略：

- `STEP` / `BURST` / `TIME`：等待完成（保持现有用例的确定性）；
- `CONTINUOUS`：不等待，保留异步行为。

可以用 `wait_for_completion` 覆盖：

```ts
testHelper.addPktSender({
  ...,
  wait_for_completion: false, // 低速长 burst 不阻塞
});
```

`TrafficSession` 只按 tx 端口串行化；不同端口可以各自 `startTransmit()`。
同一端口再次启动会先停掉该端口的旧 run。

### transmit 映射

| 现有模式     | HTTP Stream.transmit                                           |
| ------------ | -------------------------------------------------------------- |
| `CONTINUOUS` | `{ mode: "continuous" }`                                       |
| `STEP`       | `{ mode: "burst", framesPerBurst: 1, burstCount: step_count }` |
| `BURST`      | `{ mode: "burst", framesPerBurst, burstCount, burstGapMs }`    |
| `TIME`       | `{ mode: "time", durationMs }`                                 |

`burstGapMs` 由 `gap + gap_unit` 换算；`BYTES` 单位没有对应字段，会明确报错。
rate 单位映射为 `percent` / `pps` / `bytesPerSecond`。

### 报文映射

- Ethernet/VLAN/IPv4/IPv6/TCP/UDP/ARP/ICMP/MPLS/Dot3/LLC/SNAP 映射到
  `FlowTemplate.layers`，字段名使用 camelCase，由服务端转成引擎 snake_case。
- IPv4/TCP `options` 映射为 `{ type, data: "hex" }`。
- `RAW` 只能作为最后一层，转成 template payload。
- SNMP 统一编码成完整 BER 消息，作为 UDP 后的 `payload: custom`，不再依赖
  服务端的固定 SNMP 头字段。
- Dot3 的 payload 使用 `blob`，其他使用 `custom`。
- 字段 modifier 使用 `{ value, modifier: { mode, start, step, count, end } }`；
  当前服务端文档说明不会下发 `end`，随机区间能力以后端实际行为为准。
- `ControlWord` 只支持抓包解码，不支持发送。

### 资源清理

每次发送创建独立的 `auto-test-tpl-*` / `auto-test-str-*` 资源。
Run 结束或停止后按顺序清理：

```text
POST /runs/{id}/stop
  -> 轮询 GET /runs/{id} 直到 stopped/failed
  -> DELETE /streams/{streamId}
  -> DELETE /flow-templates/{templateId}
```

删除失败只记录日志，避免影响测试结果；`close()` 会停止所有 run 并删除 capture。

> 兼容性：旧版本引擎对已经自然 `stopped` 的 Run 仍要求再调用一次
> `POST /runs/{id}/stop` 释放槽位；新版本服务端对已结束的 Run 再次 Stop 会返回
> `400 E_INVAL`（detail: `没有这个 run`），同时 `GET /runs/{id}` 仍为 `stopped`。
> backend 在 stop/finalize 时会把 404/409 及该 400 都按“已停止”幂等处理，再继续
> 清理 Stream / FlowTemplate；其中 400 E_INVAL 情况会打印一次
> `[http-stream-linux] ... engine reports run already gone ...` warning 方便定位，
> 不影响清理和测试结果。

### 抓包

- 每次 `startCapture` 都删除旧 capture 再新建，保证从空缓冲开始。
- `readCapture` 会先确保 capture 停止，再下载 pcap；下载遇到 `409` 会重试。
- 空 capture 的 download 会返回 `404`（detail: `capture 没有任何帧`），
  `readCapture` 会把它当作空数组返回。
- 抓包资源以 `auto-test-capture-*` 命名，`init()` 时清理遗留资源。
- 没有 `ReadByIndex` / `ResetParser`，所有读取都走 pcap。

## 能力表

`TrafficCapabilities` 的 stream-linux `transport` 为 `http`：

| provider       | transport | modifiers | fixedLength | burstGap | batchCapture |
| -------------- | --------- | --------- | ----------- | -------- | ------------ |
| `renix`        | http      | ✅        | ✅          | ✅       | ✅           |
| `scapy`        | http      | ✅        | ✅          | ✅       | ✅           |
| `stream-linux` | http      | ✅        | ✅          | ✅       | ✅           |

## 兼容性

- 测试统一从 `@/utils` 导入 `PacketBuilder` / `StreamPort` / `TestHelper`。
- `TransmitHandle.runId` 现在是字符串；`state()` 返回
  `pending/running/paused/stopped/failed`。
- 旧 gRPC 后端、`utils/rpc/grpc/**`、`@grpc/grpc-js`、`@grpc/proto-loader`
  已删除。
- 支持解码：Ethernet / VLAN / MPLS / ControlWord / IPv4 / IPv6 / TCP / UDP /
  ICMP / ARP / Dot3 / LLC / SNAP，以及 IPv4/IPv6 上的 SNMP v1/v2c/v3。
