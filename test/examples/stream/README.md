# StreamPort 使用方式与功能用例

本目录包含两类用例：

- **收发包功能用例**（`stream-basic-forwarding` / `stream-field-parse` /
  `stream-burst` / `stream-modifier` / `stream-transmit-modes` /
  `stream-count-assertions` / `stream-vlan` / `stream-multi-port` /
  `stream-flow-isolation` / `stream-frame-size` / `stream-stop-and-wait` /
  `stream-capture-cycle` / `stream-vlan-extra` / `stream-multi-port-extra` /
  `stream-modifier-extra`）：真实测试仪 + 拓扑后端，共 141 个收发用例，覆盖收发数量、
  字段解析、发送模式、突发、递增字段、计数断言、VLAN、多流隔离、帧长、
  停止发送和多次抓包周期。
- **离线功能用例**（`stream-port-*`）：只用内存后端和 `traffic.ports` 配置对象，
  不连接 DUT、测试仪或拓扑后端，可直接运行。

收发包用例使用拓扑 `LinkConstraint.stream_ports_direct_links_type_1`：

```text
StreamPort.A <=> StreamPort.B
```

```bash
# 只运行离线用例
npx jest -i --config=config/jest.default-example.config.cjs \
  test/examples/stream/stream-port

# 只运行收发包功能用例（需要测试仪；拓扑后端可选，端口全互联时可用 topo.enabled=false）
npx jest -i --config=config/jest.default-example.config.cjs \
  test/examples/stream --testPathIgnorePatterns='stream-port-'

# 运行整个 StreamPort 目录（含离线用例）
npx jest -i --config=config/jest.default-example.config.cjs \
  test/examples/stream
```

## 使用模型

```text
测试脚本
  │  只写 StreamPort.A / StreamPort.B / ...
  ▼
TestHelper（startCapture / addPktSender / addPktChecker / stopStream）
  │  注册逻辑端口
  ▼
TrafficResource
  │  创建会话并传入本次用到的端口
  ▼
StreamPortResolver
  │  按 traffic.ports 数组下标解析
  ▼
TrafficSession
  │  预约、串行化、能力校验、调用后端
  ▼
Renix HTTP / Scapy HTTP / stream-linux HTTP
```

测试脚本里**只出现** `StreamPort` 令牌，不出现 provider、测试仪 IP、NPF 设备名、
网卡名或 topology。物理端口由 `config/env/default.json` 的 `traffic.ports` 决定：

```json
{
  "traffic": {
    "ports": [
      { "provider": "renix", "address": "//172.16.254.11/5/1", "topology": { ... } },
      { "provider": "scapy", "address": "\\Device\\NPF_{...}", "topology": { ... } }
    ]
  }
}
```

- 数组第 0 项 = `StreamPort.A`，第 1 项 = `StreamPort.B`，最多到 `StreamPort.J`。
- 调整数组顺序即可换端口，测试代码不变。
- `traffic.ports[].httpRenix` 只覆盖该端口的 Renix/Scapy HTTP 服务端，未写字段回退到 `traffic.backends.httpRenix`。

## 常用写法

```ts
import { PacketBuilder, StreamPort, TestHelper, TransmitMode } from "@/utils";

let testHelper: TestHelper;

beforeAll(async () => {
  testHelper = await new TestHelper().init();
});

afterAll(async () => {
  if (testHelper) await testHelper.destroy();
});

test("A 发包，B 抓包并按字段校验", async () => {
  testHelper.startCapture(StreamPort.B);

  testHelper.addPktSender({
    port: StreamPort.A, // 逻辑端口，不是 physical address
    packet: new PacketBuilder().setEthernet({ dst: "00:11:22:33:44:55" }),
    transmit_param: {
      mode: TransmitMode.STEP,
      param: { step_count: 10 },
    },
  });

  testHelper.addPktChecker({
    port: StreamPort.B, // addPktChecker 会自动 stopCapture + readCapture
    packet: new PacketBuilder().setEthernet({ dst: "00:11:22:33:44:55" }),
    expected_count: 10,
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
```

| 动作                           | 作用                 | StreamPort 去向                |
| ------------------------------ | -------------------- | ------------------------------ |
| `startCapture(port)`           | 开始抓包             | `TrafficSession.startCapture`  |
| `addPktSender({ port, ... })`  | 构造并发送报文       | `TrafficSession.startTransmit` |
| `stopStream(port)`             | 提前停止发送         | `TrafficSession.stopTransmit`  |
| `addPktChecker({ port, ... })` | 停止抓包、读取并校验 | `stopCapture` + `readCapture`  |

所有动作只注册、不立即执行，由 `startTest()` 按注册顺序执行。只有真正用到
流量动作时才会创建 `TrafficSession` 并预约端口。

## 用例清单

### 收发包功能（测试仪；拓扑后端可选）

端口已物理全互联时，可在 `config/env/local.json` 设置 `topo.enabled=false`，
并直接用 `traffic.ports` 指向 `stream-linux` 端口，不需要拓扑后端。

| 文件                              | 用例数 | 覆盖内容                                                                 |
| --------------------------------- | ------ | ------------------------------------------------------------------------ |
| `stream-basic-forwarding.test.ts` | 1      | STEP 发送 10 个报文，`StreamPort.B` 收到 10 个，`onCount` 回传实际匹配数 |
| `stream-field-parse.test.ts`      | 18     | Ethernet / IPv4 / IPv6 / TCP / UDP / ARP / Raw 指定字段解析              |
| `stream-burst.test.ts`            | 1      | `BURST` 模式 `burst_size=1`、`gap=1ms` 发送 100 个，对端收到 100 个      |
| `stream-modifier.test.ts`         | 16     | 8 类字段递增、步长、递减、多字段同时修改                                 |
| `stream-transmit-modes.test.ts`   | 25     | STEP / BURST、gap/rate 单位、wait_* 参数                                 |
| `stream-count-assertions.test.ts` | 13     | 精确值、EqualTo / GreaterThan / LessThan / Between、0 包和失败判据       |
| `stream-vlan.test.ts`             | 12     | VLAN 1/100/4094、优先级、DEI、QinQ、exact_layer_types                    |
| `stream-multi-port.test.ts`       | 4      | B->A 反向收发、B 突发、A->B 与 B->A 双向依次收发                         |
| `stream-flow-isolation.test.ts`   | 8      | 多条 IP / UDP / TCP / MAC 流连续收发，数量互不影响                       |
| `stream-frame-size.test.ts`       | 9      | 64 / 128 / 256 / 512 / 1024 / 1280 / 1518 字节帧长收发                   |
| `stream-stop-and-wait.test.ts`    | 5      | 长 BURST 提前 stopStream、发送前 stop、重复 stop                         |
| `stream-capture-cycle.test.ts`    | 6      | 两轮 / 三轮抓包周期、0 包周期、反向端口多轮抓包                          |
| `stream-vlan-extra.test.ts`       | 10     | VLAN 优先级 1~6、DEI、QinQ 10/20、4094/1、VLAN + IPv6                    |
| `stream-multi-port-extra.test.ts` | 4      | B->A 50 包、IPv6、双向 10/20、突发 100                                   |
| `stream-modifier-extra.test.ts`   | 9      | 递减步长、大步长、TCP 双字段、MAC 双字段、50 包递增                      |

合计 **141** 个收发包功能用例，统一使用 `StreamPort.A <=> StreamPort.B` 直连拓扑，
不连接 DUT；VLAN 用例直接携带标签。

| 文件                             | 用例数 | 覆盖内容                                     |
| -------------------------------- | ------ | -------------------------------------------- |
| `stream-direct-topology.test.ts` | 2      | A/B 直连拓扑结构校验、创建/启用/删除冒烟测试 |

直连拓扑只占用拓扑后端，不预约流量端口；可在流量后端不可用时单独验证拓扑。

### 离线功能（无需设备）

| 文件                           | 覆盖内容                                                                           |
| ------------------------------ | ---------------------------------------------------------------------------------- |
| `stream-port-token.test.ts`    | A ~ J 令牌、单例、只暴露 `id`                                                      |
| `stream-port-resolver.test.ts` | 数组下标映射、端口级 HTTP 覆盖、拓扑解析、未配置端口报错、`resolvedPortKey` 去重键 |
| `stream-port-session.test.ts`  | 端口预约去重、抓包状态、发送参数透传、同物理端口串行化、能力查询、`close` 释放     |
| `stream-port-helper.test.ts`   | `TestHelper` 四个流量动作只传逻辑端口，最终落到正确物理端点                        |

`support/fake-traffic.ts` 是内存后端替身，实现 `TrafficBackend` 契约并记录调用，
不产生网络行为。

## 实测已知限制（当前 Renix 后端）

以下能力在当前测试仪后端上不支持或表现不稳定，已从回归用例中移除：

- IPv4 TTL、IPv6 hop limit：发送时设置的值不会保留，抓包固定为 255。
- TCP `seq`：抓包返回 thrift i64 对象，与期望 number 严格比较不相等。
- ICMP：抓包解析为 `raw` 层，无法按 ICMP 字段匹配。
- `TIME` / `CONTINUOUS`：满线速发送会打满 65535 抓包缓冲区，影响后续用例。
- `ModifierMode.Random`：测试仪返回 `This modifier random start value over last value`。

因此发送模式回归保留 `STEP` / `BURST`，停止发送场景改用长 `BURST` + `stopStream`。
