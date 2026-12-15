# 支持在开启了vlan-translate功能的接口上配置vlan 类型mpls-vpws ac

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：支持在开启了vlan-translate功能的接口上配置vlan 类型mpls-vpws ac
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
                        |  DUTA  |--PortA <=> PortA--|  DUTB  |--PortD <=> StreamPort.B
StreamPort.C <=> PortB--|        |                   |        |
                        +--------+                   +--------+
```

| 设备 | 接口 | 对端设备 | 对端接口 |
| --- | --- | --- | --- |
| DUTA | PortA | DUTB | PortA |
| DUTA | PortB | 测试仪 | StreamPort.C |
| DUTA | PortD | 测试仪 | StreamPort.A |
| DUTB | PortD | 测试仪 | StreamPort.B |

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
ip address 8.8.8.1/24
enable-ldp
exit
interface PortD
switchport mode trunk
mpls-l2-circuit t1 vlan 2
exit
interface loopback0
ip address 192.168.10.10/32
exit
router rip
network 0.0.0.0/0
exit
router ldp
router-id 192.168.10.10
targeted-peer 192.168.11.10
exit
mpls l2-circuit t1 200 192.168.11.10 raw
end
configure terminal
vlan database
vlan 2-500
ethernet evc 1
dot1q mapped-vlan 333
exit
ethernet evc 2
dot1q mapped-vlan 444
exit
vlan mapping table vm
raw-vlan 123 evc 1
raw-vlan 100 200 evc 2
exit
interface PortD
switchport trunk vlan-translation
switchport trunk vlan-translation mapping table vm
switchport trunk allowed vlan add 333,444
exit
interface PortB
switchport mode trunk
switchport trunk allowed vlan add 333,444
end
```

DUTB：

```text
configure terminal
interface PortA
no switchport
label-switching
ip address 8.8.8.2/24
enable-ldp
exit
interface PortD
mpls-l2-circuit t1 ethernet
exit
interface loopback0
ip address 192.168.11.10/32
exit
router rip
network 0.0.0.0/0
exit
router ldp
router-id 192.168.11.10
targeted-peer 192.168.10.10
exit
mpls l2-circuit t1 200 192.168.10.10 raw
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 下发初始配置 | 按 4.1 在 DUTA、DUTB 下发配置 | 所有配置命令均被接受，无错误回显 |
| 基线 | 等待就绪并检查 | DUTB：`show mpls vc-table` | 在 60s 内轮询，回显包含 `Active` |
| 基线 | 查询并校验 | DUTB：`show mpls l2-circuit` | 回显包含 `t1`、`200` |
| 基线 | 查询并校验 | DUTB：`show mpls vc-table` | 回显包含 `200`、`192.168.10.10`、`Active` |
| 发送 | 开启抓包 | StreamPort.B 开始抓包 | 抓包会话启动并进入监听状态 |
| 发送 | 发送流量 | StreamPort.A 按 4.3 参数发送报文 | 报文按 4.3 参数发送并进入统计 |
| 观测 | 校验接收报文 | StreamPort.B 抓包匹配与计数检查 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面判据 |
| 发送 | 开启抓包 | StreamPort.C 开始抓包 | 抓包会话启动并进入监听状态 |
| 发送 | 发送流量 | StreamPort.A 按 4.3 参数发送报文 | 报文按 4.3 参数发送并进入统计 |
| 观测 | 校验接收报文 | StreamPort.C 抓包匹配与计数检查 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面判据 |
| 发送 | 开启抓包 | StreamPort.C 开始抓包 | 抓包会话启动并进入监听状态 |
| 发送 | 发送流量 | StreamPort.A 按 4.3 参数发送报文 | 报文按 4.3 参数发送并进入统计 |
| 观测 | 校验接收报文 | StreamPort.C 抓包匹配与计数检查 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面判据 |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.3 流量参数

- 发送方式：测试仪
- 发送端口：StreamPort.A
- 接收端口：StreamPort.B、StreamPort.C
- 报文特征（含帧长）：发送报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 2，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2；Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 123，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2；Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 200，内层类型 0x8100；VLAN 100，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2。接收匹配报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66；IPv4 1.1.1.1 → 2.2.2.2；Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 333，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2；Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 444，内层类型 0x8100；VLAN 100，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2；帧长：显式指定字段之外按测试仪默认帧长封装
- 发送模式与速率：STEP 步进发送，共 3 个发送流，每个发送流 10 包
- 发送数量 / 时长：STEP 共发送 30 包；共 3 个接收匹配校验项，期望匹配数量依次为 10、10、10 个

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 表项面 | DUTB：`show mpls vc-table` | 在 60s 内轮询，回显包含 `Active` |
| 表项面 | DUTB：`show mpls l2-circuit` | 回显包含 `t1`、`200` |
| 表项面 | DUTB：`show mpls vc-table` | 回显包含 `200`、`192.168.10.10`、`Active` |
| 协议报文面 | StreamPort.B 抓包字段匹配（第 1 组） | 期望接收报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66；IPv4 1.1.1.1 → 2.2.2.2 |
| 转发面 | StreamPort.B 抓包计数统计（第 1 组） | 匹配报文数量 = 10 个 |
| 协议报文面 | StreamPort.C 抓包字段匹配（第 2 组） | 期望接收报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 333，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2 |
| 转发面 | StreamPort.C 抓包计数统计（第 2 组） | 匹配报文数量 = 10 个 |
| 协议报文面 | StreamPort.C 抓包字段匹配（第 3 组） | 期望接收报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 444，内层类型 0x8100；VLAN 100，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2 |
| 转发面 | StreamPort.C 抓包计数统计（第 3 组） | 匹配报文数量 = 10 个 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |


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
no mpls-l2-circuit t1
switchport mode access
exit
interface PortB
switchport mode access
exit
no vlan mapping table vm
no ethernet evc 1
no ethernet evc 2
no interface loopback 0
no router rip
no router ldp
no mpls l2-circuit t1
end
```

DUTB：

```text
configure terminal
interface PortA
disable-ldp
switchport
exit
interface PortD
no mpls-l2-circuit t1
exit
no interface loopback 0
no router rip
no router ldp
no mpls l2-circuit t1
end
```

清理后检查：

- 在 DUTA、DUTB 执行 `show running-config`，确认 4.1 与 4.2 中新增的配置对象均已删除，残留对象数 = 0。
- 清理命令返回成功，无 `% Invalid input`、`% Incomplete command` 等错误回显。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 步骤：基线 / 下发初始配置 | 所有配置命令均被接受，无错误回显 |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `Active` |  |  |  |
| 步骤：基线 / 查询并校验 | 回显包含 `t1`、`200` |  |  |  |
| 步骤：基线 / 查询并校验 | 回显包含 `200`、`192.168.10.10`、`Active` |  |  |  |
| 步骤：发送 / 开启抓包 | 抓包会话启动并进入监听状态 |  |  |  |
| 步骤：发送 / 发送流量 | 报文按 4.3 参数发送并进入统计 |  |  |  |
| 步骤：观测 / 校验接收报文 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面判据 |  |  |  |
| 步骤：发送 / 开启抓包 | 抓包会话启动并进入监听状态 |  |  |  |
| 步骤：发送 / 发送流量 | 报文按 4.3 参数发送并进入统计 |  |  |  |
| 步骤：观测 / 校验接收报文 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面判据 |  |  |  |
| 步骤：发送 / 开启抓包 | 抓包会话启动并进入监听状态 |  |  |  |
| 步骤：发送 / 发送流量 | 报文按 4.3 参数发送并进入统计 |  |  |  |
| 步骤：观测 / 校验接收报文 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面判据 |  |  |  |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 观测：表项面 / DUTB：`show mpls vc-table` | 在 60s 内轮询，回显包含 `Active` |  |  |  |
| 观测：表项面 / DUTB：`show mpls l2-circuit` | 回显包含 `t1`、`200` |  |  |  |
| 观测：表项面 / DUTB：`show mpls vc-table` | 回显包含 `200`、`192.168.10.10`、`Active` |  |  |  |
| 观测：协议报文面 / StreamPort.B 抓包字段匹配（第 1 组） | 期望接收报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66；IPv4 1.1.1.1 → 2.2.2.2 |  |  |  |
| 观测：转发面 / StreamPort.B 抓包计数统计（第 1 组） | 匹配报文数量 = 10 个 |  |  |  |
| 观测：协议报文面 / StreamPort.C 抓包字段匹配（第 2 组） | 期望接收报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 333，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2 |  |  |  |
| 观测：转发面 / StreamPort.C 抓包计数统计（第 2 组） | 匹配报文数量 = 10 个 |  |  |  |
| 观测：协议报文面 / StreamPort.C 抓包字段匹配（第 3 组） | 期望接收报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 444，内层类型 0x8100；VLAN 100，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2 |  |  |  |
| 观测：转发面 / StreamPort.C 抓包计数统计（第 3 组） | 匹配报文数量 = 10 个 |  |  |  |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
