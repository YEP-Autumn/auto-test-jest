# 支持在开启了flex模式的dot1q-tunnel接口上配置vlan + cvlan类型的 mpls-vpls ac

## 1. 基本信息

- 用例编号：`0060`
- 用例标题：支持在开启了flex模式的dot1q-tunnel接口上配置vlan + cvlan类型的 mpls-vpls ac
- 所属特性 / 分组：`19-MPLS` / `02-mpls_basic` / `03-mpls_vlan_mapping`
- 级别：P1
- 类型：流量

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`mpls` |
| 软件版本 | 支持本用例特性的软件版本，且接受 4.1 中全部命令 |
| License | 支持MPLS 与 VLAN 映射相关命令 |
| 端口数量 | 至少 3 个可配置接口 |
| 测试仪端口数量 | 3 个（StreamPort.A、StreamPort.B、StreamPort.C） |

## 2. 组网与拓扑

```text
                        +--------+                   +--------+
StreamPort.A <=> PortD--|        |                   |        |
                        |  DUTA  |--PortA <=> PortA--|  DUTB  |--PortB--+
StreamPort.C <=> PortB--|        |                   |        |         |
                        +--------+                   +--------+         |
                                                                        |
                                                     +--------+         |
                             StreamPort.B <=> PortD--|  DUTC  |--PortB--+
                                                     +--------+
```

| 设备 | 接口 | 对端设备 | 对端接口 |
| --- | --- | --- | --- |
| 测试仪 | StreamPort.A | DUTA | PortD |
| DUTA | PortA | DUTB | PortA |
| DUTB | PortB | DUTC | PortB |
| DUTC | PortD | 测试仪 | StreamPort.B |
| 测试仪 | StreamPort.C | DUTA | PortB |

## 3. 预置条件

### 3.1 初始状态

- 初始状态：DUT 接口处于默认二层状态；本用例涉及的 VLAN、VRF、协议进程、静态路由、ACL、QoS 对象及隧道均为空；测试仪端口（StreamPort.A、StreamPort.B、StreamPort.C）已按第 2 章拓扑连接；设备可通过管理网或带内口登录并进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
interface PortA
no switchport
label-switching
ip address 11.11.9.1/24
enable-ldp
exit
interface PortD
switchport mode dot1q-tunnel
switchport dot1q-tunnel type flex
mpls-vpls v1 vlan 2 cvlan 3
exit
interface loopback0
ip address 11.11.1.1/32
exit
mpls vpls v1 100
vpls-peer 11.11.4.4 raw
exit
router rip
network 11.11.0.0/16
exit
router ldp
router-id 11.11.1.1
targeted-peer 11.11.4.4
transport-address 11.11.1.1
end
configure terminal
vlan database
vlan 2-500
exit
raw vlan group 1 flex-vlan 100-150
ethernet evc 1
dot1q mapped-vlan 400
exit
ethernet evc 2
dot1q mapped-vlan 401
exit
ethernet evc 3
dot1q mapped-vlan 402
exit
ethernet evc 4
dot1q mapped-vlan 403
exit
ethernet evc 5
dot1q mapped-vlan 404
exit
ethernet evc 6
dot1q mapped-vlan 500
exit
vlan mapping table vm
raw-vlan group 1 evc 5
raw-vlan-translate 200 evc 1
raw-vlan-translate 201 202 evc 2
raw-vlan 203 evc 3
raw-vlan untagged evc 4
raw-vlan out-of-range evc 6
raw-vlan 100 200 egress-vlan untagged
raw-vlan 200 300 egress-vlan 123
exit
interface PortD
switchport dot1q-tunnel vlan mapping table vm
switchport dot1q-tunnel allowed vlan add 123,200,300,400-404,500
exit
interface PortB
switchport mode trunk
switchport trunk allowed vlan add 123,200,300,400-404,500
end
```

DUTB：

```text
configure terminal
interface PortB
no switchport
label-switching
ip address 11.11.13.2/24
enable-ldp
exit
interface PortA
no switchport
label-switching
ip address 11.11.9.2/24
enable-ldp
exit
interface loopback0
ip address 11.11.2.2/32
exit
router rip
network 11.11.0.0/16
exit
router ldp
router-id 11.11.2.2
end
```

DUTC：

```text
configure terminal
interface PortB
no switchport
label-switching
ip address 11.11.13.4/24
enable-ldp
exit
interface PortD
switchport mode trunk
mpls-vpls v1 vlan 2
exit
interface loopback0
ip address 11.11.4.4/32
exit
mpls vpls v1 100
vpls-peer 11.11.1.1 raw
exit
router rip
network 11.11.0.0/16
exit
router ldp
router-id 11.11.4.4
targeted-peer 11.11.1.1
transport-address 11.11.4.4
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 下发初始配置 | 按 4.1 在 DUTA、DUTB、DUTC 下发配置 | 所有配置命令均被接受，无错误回显 |
| 基线 | 等待就绪并检查 | DUTA：`show ldp vpls` | 在 60s 内轮询，回显包含 `Up` |
| 基线 | 等待就绪并检查 | DUTC：`show ldp vpls` | 在 60s 内轮询，回显包含 `Up` |
| 基线 | 等待就绪并检查 | DUTA：`show ldp session` | 在 45s 内轮询，回显包含 `11.11.2.2`、`OPERATIONAL` |
| 基线 | 等待就绪并检查 | DUTA：`show ldp session` | 在 45s 内轮询，回显包含 `11.11.4.4`、`OPERATIONAL` |
| 基线 | 等待就绪并检查 | DUTC：`show ldp session` | 在 45s 内轮询，回显包含 `11.11.1.1`、`OPERATIONAL` |
| 基线 | 等待就绪并检查 | DUTC：`show ldp session` | 在 45s 内轮询，回显包含 `11.11.2.2`、`OPERATIONAL` |
| 发送 | 开启抓包 | StreamPort.B 开始抓包 | 抓包会话启动并进入监听状态 |
| 发送 | 发送流量 | StreamPort.A 按 4.3 第 1 组参数发送报文 | 报文按 4.3 参数发送并进入统计 |
| 观测 | 校验接收报文 | StreamPort.B 抓包匹配与计数检查 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面第 1 组判据 |
| 发送 | 开启抓包 | StreamPort.C 开始抓包 | 抓包会话启动并进入监听状态 |
| 发送 | 发送流量 | StreamPort.A 按 4.3 第 2 组参数发送报文 | 报文按 4.3 参数发送并进入统计 |
| 观测 | 校验接收报文 | StreamPort.C 抓包匹配与计数检查 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面第 2 组判据 |
| 发送 | 开启抓包 | StreamPort.C 开始抓包 | 抓包会话启动并进入监听状态 |
| 发送 | 发送流量 | StreamPort.A 按 4.3 第 3 组参数发送报文 | 报文按 4.3 参数发送并进入统计 |
| 观测 | 校验接收报文 | StreamPort.C 抓包匹配与计数检查 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面第 3 组判据 |
| 发送 | 开启抓包 | StreamPort.C 开始抓包 | 抓包会话启动并进入监听状态 |
| 发送 | 发送流量 | StreamPort.A 按 4.3 第 4 组参数发送报文 | 报文按 4.3 参数发送并进入统计 |
| 观测 | 校验接收报文 | StreamPort.C 抓包匹配与计数检查 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面第 4 组判据 |
| 发送 | 开启抓包 | StreamPort.C 开始抓包 | 抓包会话启动并进入监听状态 |
| 发送 | 发送流量 | StreamPort.A 按 4.3 第 5 组参数发送报文 | 报文按 4.3 参数发送并进入统计 |
| 观测 | 校验接收报文 | StreamPort.C 抓包匹配与计数检查 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面第 5 组判据 |
| 发送 | 开启抓包 | StreamPort.C 开始抓包 | 抓包会话启动并进入监听状态 |
| 发送 | 发送流量 | StreamPort.A 按 4.3 第 6 组参数发送报文 | 报文按 4.3 参数发送并进入统计 |
| 观测 | 校验接收报文 | StreamPort.C 抓包匹配与计数检查 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面第 6 组判据 |
| 发送 | 开启抓包 | StreamPort.C 开始抓包 | 抓包会话启动并进入监听状态 |
| 发送 | 发送流量 | StreamPort.A 按 4.3 第 7 组参数发送报文 | 报文按 4.3 参数发送并进入统计 |
| 观测 | 校验接收报文 | StreamPort.C 抓包匹配与计数检查 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面第 7 组判据 |
| 发送 | 开启抓包 | StreamPort.C 开始抓包 | 抓包会话启动并进入监听状态 |
| 发送 | 发送流量 | StreamPort.C 按 4.3 第 8 组参数发送报文 | 报文按 4.3 参数发送并进入统计 |
| 观测 | 校验接收报文 | StreamPort.A 抓包匹配与计数检查 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面第 8 组判据 |
| 发送 | 开启抓包 | StreamPort.C 开始抓包 | 抓包会话启动并进入监听状态 |
| 发送 | 发送流量 | StreamPort.C 按 4.3 第 9 组参数发送报文 | 报文按 4.3 参数发送并进入统计 |
| 观测 | 校验接收报文 | StreamPort.A 抓包匹配与计数检查 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面第 9 组判据 |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.3 流量参数

- 发送方式：测试仪
- 发送端口：StreamPort.A、StreamPort.C
- 接收端口：StreamPort.A、StreamPort.B、StreamPort.C
- 报文特征（含帧长）：
  - 第 1 组（StreamPort.A → StreamPort.B）：发送报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 2，内层类型 0x8100；VLAN 3，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2；接收匹配报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 2，内层类型 0x8100；VLAN 3，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2
  - 第 2 组（StreamPort.A → StreamPort.C）：发送报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 200，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2；接收匹配报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 400，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2
  - 第 3 组（StreamPort.A → StreamPort.C）：发送报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 202，内层类型 0x8100；VLAN 201，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2；接收匹配报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 401，内层类型 0x8100；VLAN 201，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2
  - 第 4 组（StreamPort.A → StreamPort.C）：发送报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 203，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2；接收匹配报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 402，内层类型 0x8100；VLAN 203，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2
  - 第 5 组（StreamPort.A → StreamPort.C）：发送报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2；接收匹配报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 403，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2
  - 第 6 组（StreamPort.A → StreamPort.C）：发送报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 100，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2；接收匹配报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 404，内层类型 0x8100；VLAN 100，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2
  - 第 7 组（StreamPort.A → StreamPort.C）：发送报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 44，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2；接收匹配报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 500，内层类型 0x8100；VLAN 44，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2
  - 第 8 组（StreamPort.C → StreamPort.A）：发送报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 200，内层类型 0x8100；VLAN 100，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2；接收匹配报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2
  - 第 9 组（StreamPort.C → StreamPort.A）：发送报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 300，内层类型 0x8100；VLAN 200，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2；接收匹配报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 123，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2
  - 帧长：显式指定字段之外按测试仪默认帧长封装；未列出的字段按测试仪默认值封装
- 发送模式与速率：每组均采用 STEP 步进发送，发送数量 10 包
- 发送数量 / 时长：共 9 组，第 1 组 10 包；第 2 组 10 包；第 3 组 10 包；第 4 组 10 包；第 5 组 10 包；第 6 组 10 包；第 7 组 10 包；第 8 组 10 包；第 9 组 10 包

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | DUTA：`show ldp vpls` | 在 60s 内轮询，回显包含 `Up` |
| 协议状态面 | DUTC：`show ldp vpls` | 在 60s 内轮询，回显包含 `Up` |
| 协议状态面 | DUTA：`show ldp session` | 在 45s 内轮询，回显包含 `11.11.2.2`、`OPERATIONAL` |
| 协议状态面 | DUTA：`show ldp session` | 在 45s 内轮询，回显包含 `11.11.4.4`、`OPERATIONAL` |
| 协议状态面 | DUTC：`show ldp session` | 在 45s 内轮询，回显包含 `11.11.1.1`、`OPERATIONAL` |
| 协议状态面 | DUTC：`show ldp session` | 在 45s 内轮询，回显包含 `11.11.2.2`、`OPERATIONAL` |
| 表项面 | DUTA、DUTB、DUTC：配置表项检查 | 4.1 中新增的配置对象已建立并写入设备运行配置/表项，无错误回显 |
| 计数 / 告警面 | DUTA：告警与日志检查 | 设备无新增异常告警或错误日志 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |
| 协议报文面 | StreamPort.B 抓包字段匹配（第 1 组） | 期望接收报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 2，内层类型 0x8100；VLAN 3，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2 |
| 转发面 | StreamPort.B 抓包计数统计（第 1 组） | 匹配报文数量 = 10 个 |
| 协议报文面 | StreamPort.C 抓包字段匹配（第 2 组） | 期望接收报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 400，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2 |
| 转发面 | StreamPort.C 抓包计数统计（第 2 组） | 匹配报文数量 = 10 个 |
| 协议报文面 | StreamPort.C 抓包字段匹配（第 3 组） | 期望接收报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 401，内层类型 0x8100；VLAN 201，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2 |
| 转发面 | StreamPort.C 抓包计数统计（第 3 组） | 匹配报文数量 = 10 个 |
| 协议报文面 | StreamPort.C 抓包字段匹配（第 4 组） | 期望接收报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 402，内层类型 0x8100；VLAN 203，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2 |
| 转发面 | StreamPort.C 抓包计数统计（第 4 组） | 匹配报文数量 = 10 个 |
| 协议报文面 | StreamPort.C 抓包字段匹配（第 5 组） | 期望接收报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 403，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2 |
| 转发面 | StreamPort.C 抓包计数统计（第 5 组） | 匹配报文数量 = 10 个 |
| 协议报文面 | StreamPort.C 抓包字段匹配（第 6 组） | 期望接收报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 404，内层类型 0x8100；VLAN 100，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2 |
| 转发面 | StreamPort.C 抓包计数统计（第 6 组） | 匹配报文数量 = 10 个 |
| 协议报文面 | StreamPort.C 抓包字段匹配（第 7 组） | 期望接收报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 500，内层类型 0x8100；VLAN 44，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2 |
| 转发面 | StreamPort.C 抓包计数统计（第 7 组） | 匹配报文数量 = 10 个 |
| 协议报文面 | StreamPort.A 抓包字段匹配（第 8 组） | 期望接收报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2 |
| 转发面 | StreamPort.A 抓包计数统计（第 8 组） | 匹配报文数量 = 10 个 |
| 协议报文面 | StreamPort.A 抓包字段匹配（第 9 组） | 期望接收报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 123，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2 |
| 转发面 | StreamPort.A 抓包计数统计（第 9 组） | 匹配报文数量 = 10 个 |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

DUTA：

```text
configure terminal
vlan database
no vlan 2-500
exit
interface PortA
disable-ldp
switchport
exit
interface PortD
no mpls-vpls v1 vlan 2
switchport mode access
exit
interface PortB
switchport mode access
exit
no vlan mapping table vm
no ethernet evc 1
no ethernet evc 2
no ethernet evc 3
no ethernet evc 4
no ethernet evc 5
no ethernet evc 6
no raw vlan group 1
no interface loopback 0
no mpls vpls v1
no router rip
no router ldp
end
```

DUTB：

```text
configure terminal
interface PortB
disable-ldp
switchport
exit
interface PortA
disable-ldp
switchport
exit
no interface loopback 0
no router rip
no router ldp
end
```

DUTC：

```text
configure terminal
interface PortB
disable-ldp
switchport
exit
interface PortD
no mpls-vpls v1 vlan 2
switchport mode access
exit
no interface loopback 0
no mpls vpls v1
no router rip
no router ldp
end
```

清理后检查：

- 在 DUTA、DUTB、DUTC 执行 `show running-config`，确认 4.1 与 4.2 中新增的配置对象均已删除，残留对象数 = 0。
- 清理命令返回成功，无 `% Invalid input`、`% Incomplete command` 等错误回显。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 步骤：基线 / 下发初始配置 | 所有配置命令均被接受，无错误回显 |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `Up` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `Up` |  |  |  |
| 步骤：发送 / 开启抓包 | 抓包会话启动并进入监听状态 |  |  |  |
| 步骤：发送 / 发送流量 | 报文按 4.3 参数发送并进入统计 |  |  |  |
| 步骤：观测 / 校验接收报文 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面第 1 组判据 |  |  |  |
| 步骤：发送 / 开启抓包 | 抓包会话启动并进入监听状态 |  |  |  |
| 步骤：发送 / 发送流量 | 报文按 4.3 参数发送并进入统计 |  |  |  |
| 步骤：观测 / 校验接收报文 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面第 2 组判据 |  |  |  |
| 步骤：发送 / 开启抓包 | 抓包会话启动并进入监听状态 |  |  |  |
| 步骤：发送 / 发送流量 | 报文按 4.3 参数发送并进入统计 |  |  |  |
| 步骤：观测 / 校验接收报文 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面第 3 组判据 |  |  |  |
| 步骤：发送 / 开启抓包 | 抓包会话启动并进入监听状态 |  |  |  |
| 步骤：发送 / 发送流量 | 报文按 4.3 参数发送并进入统计 |  |  |  |
| 步骤：观测 / 校验接收报文 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面第 4 组判据 |  |  |  |
| 步骤：发送 / 开启抓包 | 抓包会话启动并进入监听状态 |  |  |  |
| 步骤：发送 / 发送流量 | 报文按 4.3 参数发送并进入统计 |  |  |  |
| 步骤：观测 / 校验接收报文 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面第 5 组判据 |  |  |  |
| 步骤：发送 / 开启抓包 | 抓包会话启动并进入监听状态 |  |  |  |
| 步骤：发送 / 发送流量 | 报文按 4.3 参数发送并进入统计 |  |  |  |
| 步骤：观测 / 校验接收报文 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面第 6 组判据 |  |  |  |
| 步骤：发送 / 开启抓包 | 抓包会话启动并进入监听状态 |  |  |  |
| 步骤：发送 / 发送流量 | 报文按 4.3 参数发送并进入统计 |  |  |  |
| 步骤：观测 / 校验接收报文 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面第 7 组判据 |  |  |  |
| 步骤：发送 / 开启抓包 | 抓包会话启动并进入监听状态 |  |  |  |
| 步骤：发送 / 发送流量 | 报文按 4.3 参数发送并进入统计 |  |  |  |
| 步骤：观测 / 校验接收报文 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面第 8 组判据 |  |  |  |
| 步骤：发送 / 开启抓包 | 抓包会话启动并进入监听状态 |  |  |  |
| 步骤：发送 / 发送流量 | 报文按 4.3 参数发送并进入统计 |  |  |  |
| 步骤：观测 / 校验接收报文 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面第 9 组判据 |  |  |  |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 观测：协议状态面 / DUTA：`show ldp vpls` | 在 60s 内轮询，回显包含 `Up` |  |  |  |
| 观测：协议状态面 / DUTC：`show ldp vpls` | 在 60s 内轮询，回显包含 `Up` |  |  |  |
| 观测：协议状态面 / DUTA：`show ldp session` | 在 45s 内轮询，回显包含 `11.11.2.2`、`OPERATIONAL` |  |  |  |
| 观测：协议状态面 / DUTA：`show ldp session` | 在 45s 内轮询，回显包含 `11.11.4.4`、`OPERATIONAL` |  |  |  |
| 观测：协议状态面 / DUTC：`show ldp session` | 在 45s 内轮询，回显包含 `11.11.1.1`、`OPERATIONAL` |  |  |  |
| 观测：协议状态面 / DUTC：`show ldp session` | 在 45s 内轮询，回显包含 `11.11.2.2`、`OPERATIONAL` |  |  |  |
| 观测：表项面 / DUTA、DUTB、DUTC：配置表项检查 | 4.1 中新增的配置对象已建立并写入设备运行配置/表项，无错误回显 |  |  |  |
| 观测：计数 / 告警面 / DUTA：告警与日志检查 | 设备无新增异常告警或错误日志 |  |  |  |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |  |  |  |
| 观测：协议报文面 / StreamPort.B 抓包字段匹配（第 1 组） | 期望接收报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 2，内层类型 0x8100；VLAN 3，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2 |  |  |  |
| 观测：转发面 / StreamPort.B 抓包计数统计（第 1 组） | 匹配报文数量 = 10 个 |  |  |  |
| 观测：协议报文面 / StreamPort.C 抓包字段匹配（第 2 组） | 期望接收报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 400，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2 |  |  |  |
| 观测：转发面 / StreamPort.C 抓包计数统计（第 2 组） | 匹配报文数量 = 10 个 |  |  |  |
| 观测：协议报文面 / StreamPort.C 抓包字段匹配（第 3 组） | 期望接收报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 401，内层类型 0x8100；VLAN 201，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2 |  |  |  |
| 观测：转发面 / StreamPort.C 抓包计数统计（第 3 组） | 匹配报文数量 = 10 个 |  |  |  |
| 观测：协议报文面 / StreamPort.C 抓包字段匹配（第 4 组） | 期望接收报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 402，内层类型 0x8100；VLAN 203，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2 |  |  |  |
| 观测：转发面 / StreamPort.C 抓包计数统计（第 4 组） | 匹配报文数量 = 10 个 |  |  |  |
| 观测：协议报文面 / StreamPort.C 抓包字段匹配（第 5 组） | 期望接收报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 403，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2 |  |  |  |
| 观测：转发面 / StreamPort.C 抓包计数统计（第 5 组） | 匹配报文数量 = 10 个 |  |  |  |
| 观测：协议报文面 / StreamPort.C 抓包字段匹配（第 6 组） | 期望接收报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 404，内层类型 0x8100；VLAN 100，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2 |  |  |  |
| 观测：转发面 / StreamPort.C 抓包计数统计（第 6 组） | 匹配报文数量 = 10 个 |  |  |  |
| 观测：协议报文面 / StreamPort.C 抓包字段匹配（第 7 组） | 期望接收报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 500，内层类型 0x8100；VLAN 44，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2 |  |  |  |
| 观测：转发面 / StreamPort.C 抓包计数统计（第 7 组） | 匹配报文数量 = 10 个 |  |  |  |
| 观测：协议报文面 / StreamPort.A 抓包字段匹配（第 8 组） | 期望接收报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2 |  |  |  |
| 观测：转发面 / StreamPort.A 抓包计数统计（第 8 组） | 匹配报文数量 = 10 个 |  |  |  |
| 观测：协议报文面 / StreamPort.A 抓包字段匹配（第 9 组） | 期望接收报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 123，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2 |  |  |  |
| 观测：转发面 / StreamPort.A 抓包计数统计（第 9 组） | 匹配报文数量 = 10 个 |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
