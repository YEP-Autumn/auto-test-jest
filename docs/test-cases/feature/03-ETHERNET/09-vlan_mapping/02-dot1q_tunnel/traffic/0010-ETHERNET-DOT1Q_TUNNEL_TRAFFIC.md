# 支持配置 1 to 1 vlan translate，且不同 VLAN 映射到相同 VLAN 后 egress 方向不还原 VLAN Tag

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：支持配置 1 to 1 vlan translate，且不同 VLAN 映射到相同 VLAN 后 egress 方向不还原 VLAN Tag
- 所属特性 / 分组：`03-ETHERNET` / `09-vlan_mapping` / `02-dot1q_tunnel`
- 级别：P1
- 类型：流量

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default`；支持 802.1Q Tunneling、EVC 与 VLAN 映射 |
| 软件版本 | 支持本用例特性的软件版本，且接受 4.1 中全部命令 |
| License | 支持 802.1Q Tunneling / QinQ 相关命令 |
| 端口数量 | 至少 2 个可配置接口 |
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

- 初始状态：DUT 接口处于默认二层状态；本用例涉及的 VLAN、EVC、VLAN 映射表、VRF、协议进程、静态路由、ACL、QoS 对象及隧道均为空；测试仪端口（StreamPort.A、StreamPort.B）已按第 2 章拓扑连接；设备可通过管理网或带内口登录并进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

子用例 0010.1（支持配置 1 to 1 vlan translate）：

DUTA：

```text
configure terminal
vlan database
vlan 2-200
exit
ethernet evc 1
dot1q mapped-vlan 200
exit
vlan mapping table vm
raw-vlan-translate 10 evc 1
exit
interface PortA
switchport mode dot1q-tunnel
switchport dot1q-tunnel allowed vlan all
switchport dot1q-tunnel type flex
switchport dot1q-tunnel vlan mapping table vm
exit
interface PortB
switchport mode trunk
switchport trunk allowed vlan all
end
```

子用例 0010.2（配置不同vlan映射到相同vlan后, egress方向不会还原vlan tag）：

DUTA：

```text
configure terminal
vlan database
vlan 2-200
exit
ethernet evc 1
dot1q mapped-vlan 200
exit
vlan mapping table vm
raw-vlan-translate 10 evc 1
raw-vlan-translate 20 evc 1
exit
interface PortA
switchport mode dot1q-tunnel
switchport dot1q-tunnel allowed vlan all
switchport dot1q-tunnel type flex
switchport dot1q-tunnel vlan mapping table vm
exit
interface PortB
switchport mode trunk
switchport trunk allowed vlan all
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 子用例 0010.1：下发初始配置 | 按 4.1 在 DUTA 下发配置 | 所有配置命令均被接受，无错误回显 |
| 基线 | 子用例 0010.1：等待就绪并检查 | DUTA：`show vlan mapping table` | 在 30s 内轮询，回显包含 `raw-vlan-translate 10` |
| 发送 | 子用例 0010.1：开启抓包 | StreamPort.B 开始抓包 | 抓包会话启动并进入监听状态 |
| 发送 | 子用例 0010.1：发送 VLAN 10 流量 | StreamPort.A 按 4.3 参数发送 VLAN 10 报文 | 报文按 4.3 参数发送并进入统计 |
| 观测 | 子用例 0010.1：校验 StreamPort.B 接收报文 | StreamPort.B 抓包匹配与计数检查 | 匹配报文数量 = 10 个，接收报文 VLAN 200，字段满足 4.4 协议报文面判据 |
| 发送 | 子用例 0010.1：开启抓包 | StreamPort.A 开始抓包 | 抓包会话启动并进入监听状态 |
| 发送 | 子用例 0010.1：发送 VLAN 200 流量 | StreamPort.B 按 4.3 参数发送 VLAN 200 报文 | 报文按 4.3 参数发送并进入统计 |
| 观测 | 子用例 0010.1：校验 StreamPort.A 接收报文 | StreamPort.A 抓包匹配与计数检查 | 匹配报文数量 = 10 个，接收报文 VLAN 10，字段满足 4.4 协议报文面判据 |
| 清理 | 子用例 0010.1：清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |
| 基线 | 子用例 0010.2：下发初始配置 | 按 4.1 在 DUTA 下发配置 | 所有配置命令均被接受，无错误回显 |
| 发送 | 子用例 0010.2：开启抓包 | StreamPort.B 开始抓包 | 抓包会话启动并进入监听状态 |
| 发送 | 子用例 0010.2：发送 VLAN 10 流量 | StreamPort.A 按 4.3 参数发送 VLAN 10 报文 | 报文按 4.3 参数发送并进入统计 |
| 观测 | 子用例 0010.2：校验 VLAN 10 映射到 VLAN 200 | StreamPort.B 抓包匹配与计数检查 | 匹配报文数量 = 10 个，接收报文 VLAN 200，字段满足 4.4 协议报文面判据 |
| 发送 | 子用例 0010.2：开启抓包 | StreamPort.B 开始抓包 | 抓包会话启动并进入监听状态 |
| 发送 | 子用例 0010.2：发送 VLAN 20 流量 | StreamPort.A 按 4.3 参数发送 VLAN 20 报文 | 报文按 4.3 参数发送并进入统计 |
| 观测 | 子用例 0010.2：校验 VLAN 20 映射到 VLAN 200 | StreamPort.B 抓包匹配与计数检查 | 匹配报文数量 = 10 个，接收报文 VLAN 200，字段满足 4.4 协议报文面判据 |
| 发送 | 子用例 0010.2：开启抓包 | StreamPort.A 开始抓包 | 抓包会话启动并进入监听状态 |
| 发送 | 子用例 0010.2：发送 VLAN 200 流量 | StreamPort.B 按 4.3 参数发送 VLAN 200 报文 | 报文按 4.3 参数发送并进入统计 |
| 观测 | 子用例 0010.2：校验 egress 方向不还原 VLAN Tag | StreamPort.A 抓包匹配与计数检查 | 匹配报文数量 = 10 个，接收报文仍为 VLAN 200，字段满足 4.4 协议报文面判据 |
| 清理 | 子用例 0010.2：清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.3 流量参数

- 发送方式：测试仪
- 发送端口：StreamPort.A、StreamPort.B
- 接收端口：StreamPort.B、StreamPort.A
- 报文特征（含帧长）：子用例 0010.1：StreamPort.A 发送 Ethernet 目的 MAC 00:00:01:00:00:ee、源 MAC 00:00:a0:0a:00:66、类型 0x8100，VLAN 10、内层类型 0x0800，IPv4 1.1.1.1 → 2.2.2.2；StreamPort.B 发送 Ethernet 目的 MAC 00:00:01:00:00:cc、源 MAC 00:00:a0:0a:00:cc、类型 0x8100，VLAN 200、内层类型 0x0800，IPv4 1.1.1.1 → 2.2.2.2；接收匹配：StreamPort.B 匹配目的 MAC 00:00:01:00:00:ee、源 MAC 00:00:a0:0a:00:66、VLAN 200，StreamPort.A 匹配目的 MAC 00:00:01:00:00:cc、源 MAC 00:00:a0:0a:00:cc、VLAN 10。子用例 0010.2：StreamPort.A 分别发送 VLAN 10 与 VLAN 20 报文（Ethernet 目的 MAC 00:00:01:00:00:ee、源 MAC 00:00:a0:0a:00:66、类型 0x8100，内层类型 0x0800，IPv4 1.1.1.1 → 2.2.2.2）；StreamPort.B 发送 VLAN 200 报文（Ethernet 目的 MAC 00:00:01:00:00:cc、源 MAC 00:00:a0:0a:00:cc、类型 0x8100，内层类型 0x0800，IPv4 1.1.1.1 → 2.2.2.2）；接收匹配：StreamPort.B 对两次发送均匹配 VLAN 200（目的 MAC 00:00:01:00:00:ee、源 MAC 00:00:a0:0a:00:66），StreamPort.A 匹配 VLAN 200（目的 MAC 00:00:01:00:00:cc、源 MAC 00:00:a0:0a:00:cc）；帧长：显式指定字段之外按测试仪默认帧长封装
- 发送模式与速率：STEP 步进发送，每个发送流发送数量 10 包
- 发送数量 / 时长：每个发送流 STEP 发送 10 包；子用例 0010.1 共 2 个发送流与 2 个接收检查，子用例 0010.2 共 3 个发送流与 3 个接收检查，各接收匹配数量均 = 10 个

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 表项面 | 子用例 0010.1：DUTA：`show vlan mapping table` | 在 30s 内轮询，回显包含 `raw-vlan-translate 10` |
| 协议报文面 | 子用例 0010.1：StreamPort.B 抓包字段匹配 | 期望接收报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 200，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2 |
| 转发面 | 子用例 0010.1：StreamPort.B 抓包计数统计 | 匹配报文数量 = 10 个 |
| 协议报文面 | 子用例 0010.1：StreamPort.A 抓包字段匹配 | 期望接收报文：Ethernet 目的 MAC 00:00:01:00:00:cc，源 MAC 00:00:a0:0a:00:cc，类型 0x8100；VLAN 10，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2 |
| 转发面 | 子用例 0010.1：StreamPort.A 抓包计数统计 | 匹配报文数量 = 10 个 |
| 协议状态面 | 子用例 0010.1：DUTA：按 4.1 下发配置命令 | 所有配置命令均被接受，未出现 `% Invalid input`、`% Incomplete command` 等错误回显 |
| 恢复 / 资源面 | 子用例 0010.1：第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |
| 协议报文面 | 子用例 0010.2：StreamPort.B 抓包字段匹配（VLAN 10 → VLAN 200） | 期望接收报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 200，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2 |
| 转发面 | 子用例 0010.2：StreamPort.B 抓包计数统计（VLAN 10 → VLAN 200） | 匹配报文数量 = 10 个 |
| 协议报文面 | 子用例 0010.2：StreamPort.B 抓包字段匹配（VLAN 20 → VLAN 200） | 期望接收报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 200，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2 |
| 转发面 | 子用例 0010.2：StreamPort.B 抓包计数统计（VLAN 20 → VLAN 200） | 匹配报文数量 = 10 个 |
| 协议报文面 | 子用例 0010.2：StreamPort.A 抓包字段匹配（egress 方向） | 期望接收报文：Ethernet 目的 MAC 00:00:01:00:00:cc，源 MAC 00:00:a0:0a:00:cc，类型 0x8100；VLAN 200，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2 |
| 转发面 | 子用例 0010.2：StreamPort.A 抓包计数统计（egress 方向） | 匹配报文数量 = 10 个 |
| 协议状态面 | 子用例 0010.2：DUTA：按 4.1 下发配置命令 | 所有配置命令均被接受，未出现 `% Invalid input`、`% Incomplete command` 等错误回显 |
| 恢复 / 资源面 | 子用例 0010.2：第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

两个子用例均执行以下清理配置：

DUTA：

```text
configure terminal
vlan database
no vlan 2-200
exit
interface PortA
switchport mode access
exit
interface PortB
switchport mode access
exit
no vlan mapping table vm
no ethernet evc 1
end
```

清理后检查：

- 在 DUTA 执行 `show running-config`，确认 VLAN 2-200、EVC 1、VLAN 映射表 vm 及端口 dot1q-tunnel/trunk 配置均已删除，接口恢复 access 模式，残留对象数 = 0。
- 清理命令返回成功，无 `% Invalid input`、`% Incomplete command` 等错误回显。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 步骤：基线 / 子用例 0010.1：下发初始配置 | 所有配置命令均被接受，无错误回显 |  |  |  |
| 步骤：基线 / 子用例 0010.1：等待就绪并检查 | 在 30s 内轮询，回显包含 `raw-vlan-translate 10` |  |  |  |
| 步骤：发送 / 子用例 0010.1：开启抓包 | 抓包会话启动并进入监听状态 |  |  |  |
| 步骤：发送 / 子用例 0010.1：发送 VLAN 10 流量 | 报文按 4.3 参数发送并进入统计 |  |  |  |
| 步骤：观测 / 子用例 0010.1：校验 StreamPort.B 接收报文 | 匹配报文数量 = 10 个，接收报文 VLAN 200，字段满足 4.4 协议报文面判据 |  |  |  |
| 步骤：发送 / 子用例 0010.1：开启抓包 | 抓包会话启动并进入监听状态 |  |  |  |
| 步骤：发送 / 子用例 0010.1：发送 VLAN 200 流量 | 报文按 4.3 参数发送并进入统计 |  |  |  |
| 步骤：观测 / 子用例 0010.1：校验 StreamPort.A 接收报文 | 匹配报文数量 = 10 个，接收报文 VLAN 10，字段满足 4.4 协议报文面判据 |  |  |  |
| 步骤：清理 / 子用例 0010.1：清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 步骤：基线 / 子用例 0010.2：下发初始配置 | 所有配置命令均被接受，无错误回显 |  |  |  |
| 步骤：发送 / 子用例 0010.2：开启抓包 | 抓包会话启动并进入监听状态 |  |  |  |
| 步骤：发送 / 子用例 0010.2：发送 VLAN 10 流量 | 报文按 4.3 参数发送并进入统计 |  |  |  |
| 步骤：观测 / 子用例 0010.2：校验 VLAN 10 映射到 VLAN 200 | 匹配报文数量 = 10 个，接收报文 VLAN 200，字段满足 4.4 协议报文面判据 |  |  |  |
| 步骤：发送 / 子用例 0010.2：开启抓包 | 抓包会话启动并进入监听状态 |  |  |  |
| 步骤：发送 / 子用例 0010.2：发送 VLAN 20 流量 | 报文按 4.3 参数发送并进入统计 |  |  |  |
| 步骤：观测 / 子用例 0010.2：校验 VLAN 20 映射到 VLAN 200 | 匹配报文数量 = 10 个，接收报文 VLAN 200，字段满足 4.4 协议报文面判据 |  |  |  |
| 步骤：发送 / 子用例 0010.2：开启抓包 | 抓包会话启动并进入监听状态 |  |  |  |
| 步骤：发送 / 子用例 0010.2：发送 VLAN 200 流量 | 报文按 4.3 参数发送并进入统计 |  |  |  |
| 步骤：观测 / 子用例 0010.2：校验 egress 方向不还原 VLAN Tag | 匹配报文数量 = 10 个，接收报文仍为 VLAN 200，字段满足 4.4 协议报文面判据 |  |  |  |
| 步骤：清理 / 子用例 0010.2：清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 观测：表项面 / 子用例 0010.1：DUTA：`show vlan mapping table` | 在 30s 内轮询，回显包含 `raw-vlan-translate 10` |  |  |  |
| 观测：协议报文面 / 子用例 0010.1：StreamPort.B 抓包字段匹配 | 期望接收报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 200，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2 |  |  |  |
| 观测：转发面 / 子用例 0010.1：StreamPort.B 抓包计数统计 | 匹配报文数量 = 10 个 |  |  |  |
| 观测：协议报文面 / 子用例 0010.1：StreamPort.A 抓包字段匹配 | 期望接收报文：Ethernet 目的 MAC 00:00:01:00:00:cc，源 MAC 00:00:a0:0a:00:cc，类型 0x8100；VLAN 10，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2 |  |  |  |
| 观测：转发面 / 子用例 0010.1：StreamPort.A 抓包计数统计 | 匹配报文数量 = 10 个 |  |  |  |
| 观测：协议状态面 / 子用例 0010.1：DUTA：按 4.1 下发配置命令 | 所有配置命令均被接受，未出现 `% Invalid input`、`% Incomplete command` 等错误回显 |  |  |  |
| 观测：恢复 / 资源面 / 子用例 0010.1：第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |  |  |  |
| 观测：协议报文面 / 子用例 0010.2：StreamPort.B 抓包字段匹配（VLAN 10 → VLAN 200） | 期望接收报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 200，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2 |  |  |  |
| 观测：转发面 / 子用例 0010.2：StreamPort.B 抓包计数统计（VLAN 10 → VLAN 200） | 匹配报文数量 = 10 个 |  |  |  |
| 观测：协议报文面 / 子用例 0010.2：StreamPort.B 抓包字段匹配（VLAN 20 → VLAN 200） | 期望接收报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 200，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2 |  |  |  |
| 观测：转发面 / 子用例 0010.2：StreamPort.B 抓包计数统计（VLAN 20 → VLAN 200） | 匹配报文数量 = 10 个 |  |  |  |
| 观测：协议报文面 / 子用例 0010.2：StreamPort.A 抓包字段匹配（egress 方向） | 期望接收报文：Ethernet 目的 MAC 00:00:01:00:00:cc，源 MAC 00:00:a0:0a:00:cc，类型 0x8100；VLAN 200，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2 |  |  |  |
| 观测：转发面 / 子用例 0010.2：StreamPort.A 抓包计数统计（egress 方向） | 匹配报文数量 = 10 个 |  |  |  |
| 观测：协议状态面 / 子用例 0010.2：DUTA：按 4.1 下发配置命令 | 所有配置命令均被接受，未出现 `% Invalid input`、`% Incomplete command` 等错误回显 |  |  |  |
| 观测：恢复 / 资源面 / 子用例 0010.2：第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |  |  |  |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0010.1` |  |  |  |
| `0010.2` |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
