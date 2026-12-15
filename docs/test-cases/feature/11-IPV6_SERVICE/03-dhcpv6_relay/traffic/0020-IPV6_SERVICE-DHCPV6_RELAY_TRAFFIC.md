# DHCPv6 中继通过 Prefix Delegation 学习客户端路由

## 1. 基本信息

- 用例编号：`0020`
- 用例标题：DHCPv6 中继通过 Prefix Delegation 学习客户端路由
- 所属特性 / 分组：`11-IPV6_SERVICE` / `03-dhcpv6_relay`
- 级别：P0
- 类型：流量

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 支持 DHCPv6 Relay 与 PD 路由学习；服务器组数量不少于 1，PD 表项不少于 1 |
| 软件版本 | 支持本用例特性的软件版本，且接受 4.1 中全部命令 |
| License | 无额外 License 要求 |
| 端口数量 | 至少 2 个可配置接口（DUTA） |
| 测试仪端口数量 | 2 个（StreamPort.A、StreamPort.B） |

## 2. 组网与拓扑

```text
                        +--------+
StreamPort.A <=> PortA--|  DUTA  |--PortB <=> StreamPort.B
                        +--------+
```

| 设备 | 接口 | 对端设备 | 对端接口 |
| --- | --- | --- | --- |
| 测试仪 | StreamPort.A | DUTA | PortA |
| DUTA | PortB | 测试仪 | StreamPort.B |

## 3. 预置条件

### 3.1 初始状态

- 初始状态：DUT 接口处于默认二层状态；本用例涉及的 VLAN、VRF、协议进程、静态路由、ACL、QoS 对象及隧道均为空；测试仪端口（StreamPort.A、StreamPort.B）已按第 2 章拓扑连接；设备可通过管理网或带内口登录并进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
ipv6 enable
service dhcpv6 enable
dhcpv6 relay
dhcpv6 relay pd route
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
| 基线 | 下发初始配置 | 按 4.1 在 DUTA 下发配置 | 所有配置命令均被接受，无错误回显 |
| 基线 | 等待 | 等待 3s | 等待时长结束 |
| 基线 | 等待就绪并检查 | DUTA：`show services` | 在 10s 内轮询，`dhcpv6 enable` |
| 基线 | 查询并校验 | DUTA：`show running-config \| include dhcpv6` | `dhcpv6 relay pd route` |
| 基线 | 等待就绪并检查 | DUTA：`show dhcpv6 relay interfaces` | 在 10s 内轮询，`DHCPv6 relay service status:` 为 `enabled`（不区分大小写） |
| 触发 | 清零统计/表项 | DUTA：`clear dhcpv6 relay statistics`；`clear dhcpv6 relay pd route` | 命令执行完成，无异常中断 |
| 发送 | 开启抓包 | StreamPort.B 开始抓包 | 抓包会话启动并进入监听状态 |
| 发送 | 发送流量 | StreamPort.A 按 4.3 参数发送报文 | 按 4.3 参数发送 1 包，发送过程无异常 |
| 观测 | 校验接收报文 | StreamPort.B 抓包匹配与计数检查 | 匹配报文数量 = 1 个，报文字段满足 4.4 协议报文面判据 |
| 发送 | 开启抓包 | StreamPort.A 开始抓包 | 抓包会话启动并进入监听状态 |
| 发送 | 发送流量 | StreamPort.B 按 4.3 参数发送报文 | 按 4.3 参数发送 1 包，发送过程无异常 |
| 观测 | 校验接收报文 | StreamPort.A 抓包匹配与计数检查 | 匹配报文数量 = 1 个，报文字段满足 4.4 协议报文面判据 |
| 观测 | 等待就绪并检查 | DUTA：`show dhcpv6 relay pd client` | 在 15s 内轮询，`2003:100:700:7000::/64` |
| 观测 | 等待就绪并检查 | DUTA：`show ipv6 route` | 在 15s 内轮询，`2003:100:700:7000::/64` |
| 观测 | 查询并校验 | DUTA：`show dhcpv6 relay pd client` | `Interface` 字段为 `PortA`；`Client DUID` 为 `00030001020000000011`；`Client IPv6 address` 为 `2001:1001::100`；`IA ID` 为 `0002`；`IA Prefix` 为 `2003:100:700:7000::/64`；`preferred/max lifetime` 为 `100/112`；`route status` 为 `success` |
| 观测 | 查询并校验 | DUTA：`show ipv6 route` | 路由表项 `S Dr 2003:100:700:7000::/64 [254/0]`；下一跳 `2001:1001::100`，出接口 `PortA` |
| 观测 | 查询并校验 | DUTA：`show dhcpv6 relay statistics` | `Client relayed packets` 计数 ≥ 1；`Server relayed packets` 计数 ≥ 1；`Client error packets` 计数 = 0；`Server error packets` 计数 = 0 |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.3 流量参数

- 发送方式：测试仪
- 发送端口：StreamPort.A、StreamPort.B
- 接收端口：StreamPort.B、StreamPort.A
- 报文特征（含帧长）：发送报文1：Ethernet 目的 MAC 33:33:00:01:00:02，源 MAC 00:00:00:11:22:33，类型 0x86dd；IPv6 2001:1001::100 → ff02::1:2，下一头部 UDP，跳数限制 1；UDP 546 → 547；DHCPv6 Solicit 原始负载（携带 IA_PD，IAID=2）；发送报文2：Ethernet 目的 MAC DUTA 路由 MAC，源 MAC 00:00:00:11:22:44，类型 0x86dd；IPv6 2001:1000::1 → 2001:1000::2，下一头部 UDP，跳数限制 64；UDP 547 → 547；DHCPv6 Relay-Reply 原始负载（封装携带 IAPREFIX 的 Reply）；接收匹配报文1：IPv6 目的 2001:1000::1，下一头部 UDP；UDP 547 → 547；DHCPv6 Relay-Forward 原始负载（封装携带 IA_PD 的 Solicit）；接收匹配报文2：IPv6 目的 2001:1001::100，下一头部 UDP；UDP 547 → 546；DHCPv6 Reply 原始负载（携带 IAPREFIX 2003:100:700:7000::/64）；帧长：显式指定字段之外按测试仪默认帧长封装
- 发送模式与速率：STEP 步进发送，发送数量 1 包
- 发送数量 / 时长：STEP 发送 1 包；匹配报文数量 = 1 个

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | DUTA：按 4.1/4.2 执行配置命令 | 配置命令逐条执行成功，未出现 `% Invalid input`、`% Incomplete command` 等错误回显 |
| 协议状态面 | DUTA：`show services` | 在 10s 内轮询，`dhcpv6 enable` |
| 表项面 | DUTA：`show running-config \| include dhcpv6` | `dhcpv6 relay pd route` |
| 协议状态面 | DUTA：`show dhcpv6 relay interfaces` | 在 10s 内轮询，`DHCPv6 relay service status:` 为 `enabled`（不区分大小写） |
| 计数 / 告警面 | DUTA：`clear dhcpv6 relay statistics；clear dhcpv6 relay pd route` | 命令执行成功，未出现 `Invalid` 或 `error` 回显 |
| 协议报文面 | StreamPort.B 抓包字段匹配 | 期望接收报文：IPv6 目的 2001:1000::1，下一头部 UDP；UDP 547 → 547；DHCPv6 Relay-Forward 原始负载（封装携带 IA_PD 的 Solicit） |
| 转发面 | StreamPort.B 抓包计数统计 | 匹配报文数量 = 1 个 |
| 协议报文面 | StreamPort.A 抓包字段匹配 | 期望接收报文：IPv6 目的 2001:1001::100，下一头部 UDP；UDP 547 → 546；DHCPv6 Reply 原始负载（携带 IAPREFIX 2003:100:700:7000::/64） |
| 转发面 | StreamPort.A 抓包计数统计 | 匹配报文数量 = 1 个 |
| 表项面 | DUTA：`show dhcpv6 relay pd client` | 在 15s 内轮询，`2003:100:700:7000::/64` |
| 表项面 | DUTA：`show ipv6 route` | 在 15s 内轮询，`2003:100:700:7000::/64` |
| 表项面 | DUTA：`show dhcpv6 relay pd client` | `Interface` 字段为 `PortA`；`Client DUID` 为 `00030001020000000011`；`Client IPv6 address` 为 `2001:1001::100`；`IA ID` 为 `0002`；`IA Prefix` 为 `2003:100:700:7000::/64`；`preferred/max lifetime` 为 `100/112`；`route status` 为 `success` |
| 表项面 | DUTA：`show ipv6 route` | 路由表项 `S Dr 2003:100:700:7000::/64 [254/0]`；下一跳 `2001:1001::100`，出接口 `PortA` |
| 计数 / 告警面 | DUTA：`show dhcpv6 relay statistics` | `Client relayed packets` 计数 ≥ 1；`Server relayed packets` 计数 ≥ 1；`Client error packets` 计数 = 0；`Server error packets` 计数 = 0 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 中不含本用例新增配置对象（残留对象数 = 0） |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

DUTA：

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
no dhcpv6 relay pd route
service dhcpv6 disable
no ipv6 enable
end
clear dhcpv6 relay pd route
```

清理后检查：

- 在 DUTA 执行 `show running-config`，确认 4.1 与 4.2 中新增的配置对象均已删除，残留对象数 = 0。
- 清理命令返回成功，无 `% Invalid input`、`% Incomplete command` 等错误回显。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 步骤：基线 / 下发初始配置 | 所有配置命令均被接受，无错误回显 |  |  |  |
| 步骤：基线 / 等待 | 等待时长结束 |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 10s 内轮询，`dhcpv6 enable` |  |  |  |
| 步骤：基线 / 查询并校验 | `dhcpv6 relay pd route` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 10s 内轮询，`DHCPv6 relay service status:` 为 `enabled`（不区分大小写） |  |  |  |
| 步骤：触发 / 清零统计/表项 | 命令执行完成，无异常中断 |  |  |  |
| 步骤：发送 / 开启抓包 | 抓包会话启动并进入监听状态 |  |  |  |
| 步骤：发送 / 发送流量 | 按 4.3 参数发送 1 包，发送过程无异常 |  |  |  |
| 步骤：观测 / 校验接收报文 | 匹配报文数量 = 1 个，报文字段满足 4.4 协议报文面判据 |  |  |  |
| 步骤：发送 / 开启抓包 | 抓包会话启动并进入监听状态 |  |  |  |
| 步骤：发送 / 发送流量 | 按 4.3 参数发送 1 包，发送过程无异常 |  |  |  |
| 步骤：观测 / 校验接收报文 | 匹配报文数量 = 1 个，报文字段满足 4.4 协议报文面判据 |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 15s 内轮询，`2003:100:700:7000::/64` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 15s 内轮询，`2003:100:700:7000::/64` |  |  |  |
| 步骤：观测 / 查询并校验 | `Interface` 字段为 `PortA`；`Client DUID` 为 `00030001020000000011`；`Client IPv6 address` 为 `2001:1001::100`；`IA ID` 为 `0002`；`IA Prefix` 为 `2003:100:700:7000::/64`；`preferred/max lifetime` 为 `100/112`；`route status` 为 `success` |  |  |  |
| 步骤：观测 / 查询并校验 | 路由表项 `S Dr 2003:100:700:7000::/64 [254/0]`；下一跳 `2001:1001::100`，出接口 `PortA` |  |  |  |
| 步骤：观测 / 查询并校验 | `Client relayed packets` 计数 ≥ 1；`Server relayed packets` 计数 ≥ 1；`Client error packets` 计数 = 0；`Server error packets` 计数 = 0 |  |  |  |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 观测：协议状态面 / DUTA：按 4.1/4.2 执行配置命令 | 配置命令逐条执行成功，未出现 `% Invalid input`、`% Incomplete command` 等错误回显 |  |  |  |
| 观测：协议状态面 / DUTA：`show services` | 在 10s 内轮询，`dhcpv6 enable` |  |  |  |
| 观测：表项面 / DUTA：`show running-config \| include dhcpv6` | `dhcpv6 relay pd route` |  |  |  |
| 观测：协议状态面 / DUTA：`show dhcpv6 relay interfaces` | 在 10s 内轮询，`DHCPv6 relay service status:` 为 `enabled`（不区分大小写） |  |  |  |
| 观测：计数 / 告警面 / DUTA：`clear dhcpv6 relay statistics；clear dhcpv6 relay pd route` | 命令执行成功，未出现 `Invalid` 或 `error` 回显 |  |  |  |
| 观测：协议报文面 / StreamPort.B 抓包字段匹配 | 期望接收报文：IPv6 目的 2001:1000::1，下一头部 UDP；UDP 547 → 547；DHCPv6 Relay-Forward 原始负载（封装携带 IA_PD 的 Solicit） |  |  |  |
| 观测：转发面 / StreamPort.B 抓包计数统计 | 匹配报文数量 = 1 个 |  |  |  |
| 观测：协议报文面 / StreamPort.A 抓包字段匹配 | 期望接收报文：IPv6 目的 2001:1001::100，下一头部 UDP；UDP 547 → 546；DHCPv6 Reply 原始负载（携带 IAPREFIX 2003:100:700:7000::/64） |  |  |  |
| 观测：转发面 / StreamPort.A 抓包计数统计 | 匹配报文数量 = 1 个 |  |  |  |
| 观测：表项面 / DUTA：`show dhcpv6 relay pd client` | 在 15s 内轮询，`2003:100:700:7000::/64` |  |  |  |
| 观测：表项面 / DUTA：`show ipv6 route` | 在 15s 内轮询，`2003:100:700:7000::/64` |  |  |  |
| 观测：表项面 / DUTA：`show dhcpv6 relay pd client` | `Interface` 字段为 `PortA`；`Client DUID` 为 `00030001020000000011`；`Client IPv6 address` 为 `2001:1001::100`；`IA ID` 为 `0002`；`IA Prefix` 为 `2003:100:700:7000::/64`；`preferred/max lifetime` 为 `100/112`；`route status` 为 `success` |  |  |  |
| 观测：表项面 / DUTA：`show ipv6 route` | 路由表项 `S Dr 2003:100:700:7000::/64 [254/0]`；下一跳 `2001:1001::100`，出接口 `PortA` |  |  |  |
| 观测：计数 / 告警面 / DUTA：`show dhcpv6 relay statistics` | `Client relayed packets` 计数 ≥ 1；`Server relayed packets` 计数 ≥ 1；`Client error packets` 计数 = 0；`Server error packets` 计数 = 0 |  |  |  |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 中不含本用例新增配置对象（残留对象数 = 0） |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
