# DHCPv6 中继支持客户端与服务器之间的双向报文转发

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：DHCPv6 中继支持客户端与服务器之间的双向报文转发
- 所属特性 / 分组：`11-IPV6_SERVICE` / `DHCPv6 Relay配置`
- 级别：P0
- 类型：流量

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 支持 DHCPv6 Relay；服务器组数量不少于 1 |
| 软件版本 | 接受本用例命令 |
| License | 无额外 License 要求 |
| 端口数量 | 2 个三层物理接口 |
| 测试仪端口数量 | 支持 IPv6 报文发送、抓包与字段匹配 |

## 2. 组网与拓扑

```text
                            +------------------------------+
                            |             DUTA             |
  StreamPort.A <=> PortA ---| 2001:1001::1/64              |
  (DHCPv6 Client)           | dhcpv6-server 1              |
                            |                              |
                            | 2001:1000::2/64 --- PortB <=>|<=> StreamPort.B
                            +------------------------------+    (DHCPv6 Server)
```

| 设备 | 接口 | 对端设备 | 对端接口 |
| --- | --- | --- | --- |
| DUTA | PortA | StreamPort.A |  |
| DUTA | PortB | StreamPort.B |  |
| StreamPort.A | 测试仪端口 A | DUTA | PortA |
| StreamPort.B | 测试仪端口 B | DUTA | PortB |

## 3. 预置条件

### 3.1 初始状态

- 初始状态：DUTA 的 `PortA` 与 `PortB` 处于二层默认态；VLAN、三层接口、IPv6 地址、静态邻居与 DHCPv6 配置均为空；DUTA 未启用 `service dhcpv6`，未配置 DHCPv6 服务器组，未启用 DHCPv6 Relay；StreamPort.A 与 StreamPort.B 已连接并可用，测试仪端口未发送其它 DHCPv6 报文；需要预先存在的配置：无

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
ipv6 enable
service dhcpv6 enable
dhcpv6 relay
dhcpv6-server 1 2001:1000::1
interface PortA
no switchport
ipv6 address 2001:1001::1/64
dhcpv6-server 1
no shutdown
exit
interface PortB
no switchport
ipv6 address 2001:1000::2/64
no shutdown
exit
ipv6 neighbor 2001:1000::1 0000.0011.2244
ipv6 neighbor 2001:1001::100 0000.0011.2233
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 配置 | 配置生效 | `show services` | `dhcpv6` 状态为 `enable` |
| 服务器组检查 | 服务器组检查 | `show dhcpv6-server` | 组 `1` 包含 `2001:1000::1` |
| 中继接口检查 | 中继接口检查 | `show dhcpv6 relay interfaces` | 服务状态为 `enabled`，客户端侧接口属于组 `1` |
| 清除统计 | 清除统计 | `clear dhcpv6 relay statistics` | 命令执行成功，计数清零 |
| 启动服务器侧抓包 | 启动服务器侧抓包 | `startCapture(StreamPort.B)` | 抓包启动成功 |
| 客户端发送 Solicit | 客户端发送 Solicit | `StreamPort.A` 发送 1 个 Solicit | 发送完成 |
| 服务器侧校验 | 服务器侧校验 | `StreamPort.B` 抓包匹配 Relay-Forward | 匹配报文数 = 1 |
| 启动客户端侧抓包 | 启动客户端侧抓包 | `startCapture(StreamPort.A)` | 抓包启动成功 |
| 服务器发送 Relay-Reply | 服务器发送 Relay-Reply | `StreamPort.B` 发送 1 个 Relay-Reply | 发送完成 |
| 客户端侧校验 | 客户端侧校验 | `StreamPort.A` 抓包匹配 Reply | 匹配报文数 = 1 |
| 中继统计校验 | 中继统计校验 | `show dhcpv6 relay statistics` | 客户端与服务器中继计数均增加，错误计数为 0 |
| 清理 | 清理 | 执行第 5 章清理命令 | 配置与表项恢复初始状态 |
| 恢复 | 删除接口中继配置 | `no dhcpv6-server` | 接口不再属于服务器组 |
| 恢复 | 删除服务器组 | `no dhcpv6-server 1` | 组 `1` 不存在 |
| 恢复 | 关闭中继与 DHCPv6 服务 | `no dhcpv6 relay`、`service dhcpv6 disable` | DHCPv6 Relay 与 DHCPv6 服务关闭 |
| 恢复 | 恢复三层接口 | `no ipv6 address ...`、`switchport` | 接口恢复二层默认态 |
| 恢复 | 删除静态邻居 | `no ipv6 neighbor ...` | 静态邻居表项释放 |
| 观测 | 观测与判定 | 按 4.4 执行 | 见 4.4 判据 |

### 4.3 流量参数

- 发送方式：测试仪
- 发送端口：发送 A、接收 B
- 接收端口：发送 B、接收 A
- 报文特征（含帧长）：客户端报文：UDP 546→547，目的 `ff02::1:2`；服务器报文：UDP 547→547，目的 `2001:1000::2`；帧长按测试仪默认
- 发送模式与速率：定量发送（STEP）
- 发送数量 / 时长：1 包

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议报文面 | StreamPort.B 抓包并解析 Relay-Forward | 目的地址为 `2001:1000::1`，UDP 547→547；负载为 `0x0c`，hop-count 为 0，link-address 为 `2001:1001::1`，peer-address 为 `2001:1001::100`，包含 Interface-ID（option 18，值 1），option 9 内容与 Solicit 完全一致 |
| 协议报文面 | StreamPort.A 抓包并解析 Reply | 目的地址为 `2001:1001::100`，UDP 547→546；负载为 `0x07`，事务 ID 为 `0x123456`，包含客户端 DUID、IA_NA 与 IAADDR `2001:1001::1000`（preferred 100s / valid 112s） |
| 协议状态面 | `show dhcpv6 relay interfaces` | 中继服务状态为 `enabled`，客户端侧接口属于服务器组 `1` |
| 表项面 | `show dhcpv6-server` | 组 `1` 包含服务器地址 `2001:1000::1` |
| 计数 / 告警面 | `show dhcpv6 relay statistics` | `Client relayed packets` 与 `Server relayed packets` 均增加；`Client error packets` 与 `Server error packets` 均为 0 |
| 恢复 / 资源面 | 清理后执行 `show running-config` 与 `show ipv6 neighbors` | 无本用例残留配置与静态邻居 |

判定规则：

- 步骤 1：`show services` 中 `dhcpv6` 状态 = `enable`。
- 步骤 2：`show dhcpv6-server` 中组 `1` 包含 `2001:1000::1`。
- 步骤 3：`show dhcpv6 relay interfaces` 中服务状态 = `enabled`，且客户端侧接口属于组 `1`。
- 步骤 7：StreamPort.B 匹配 Relay-Forward 的报文数 = 1，且 IPv6 目的地址、UDP 端口与 DHCPv6 负载全部匹配。
- 步骤 10：StreamPort.A 匹配 Reply 的报文数 = 1，且 IPv6 目的地址、UDP 端口与 DHCPv6 负载全部匹配。
- 步骤 11：`Client relayed packets` ≥ 1，`Server relayed packets` ≥ 1，`Client error packets` = 0，`Server error packets` = 0。
- 步骤 12：清理后无本用例残留配置、静态邻居与服务器组。

## 5. 清理

```text
configure terminal
no ipv6 neighbor 2001:1000::1
no ipv6 neighbor 2001:1001::100
interface PortA
no dhcpv6-server
no ipv6 address 2001:1001::1/64
switchport
exit
interface PortB
no ipv6 address 2001:1000::2/64
switchport
exit
no dhcpv6-server 1
no dhcpv6 relay
service dhcpv6 disable
no ipv6 enable
end
```

清理后检查：

```text
show running-config | include dhcpv6
show dhcpv6-server
show dhcpv6 relay interfaces
show ipv6 neighbors
```

预期：`show dhcpv6-server` 中无组 `1`，`show dhcpv6 relay interfaces` 中无客户端侧接口，`show ipv6 neighbors` 中无 `2001:1001::100` 与 `2001:1000::1` 的静态表项。

- 现场保留：默认清理；需要保留现场时设置 `PRESERVE_SCENE=1` 并记录拓扑与配置。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 协议报文面 | 见 4.4 判据 |  |  |  |
| 协议报文面 | 见 4.4 判据 |  |  |  |
| 协议状态面 | 见 4.4 判据 |  |  |  |
| 表项面 | 见 4.4 判据 |  |  |  |
| 计数 / 告警面 | 见 4.4 判据 |  |  |  |
| 恢复 / 资源面 | 见 4.4 判据 |  |  |  |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0010` |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
