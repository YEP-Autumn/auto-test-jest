# VPLS stacking VLAN AC 配置 control-word 后同一接口多用户 VLAN 均可携带控制字并正常转发

## 1. 基本信息

- 用例编号：`0120`
- 用例标题：VPLS stacking VLAN AC 配置 control-word 后同一接口多用户 VLAN 均可携带控制字并正常转发
- 所属特性 / 分组：`19-MPLS` / `02-mpls_basic` / `06-mpls_stacking_vlan_ac`
- 级别：P1
- 类型：流量

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | MPLS PE 设备（DUTA / DUTB），支持所需 VPLS / VPWS 实例、AC 与 VLAN 范围，支持 `monitor session` NNI tx 镜像 |
| 软件版本 | 支持本文命令的 MPLS 版本 |
| License | 无 |
| 端口数量 | DUTA 至少 3 个接口（`PortA`、`PortB`、`PortD`），DUTB 至少 2 个（`PortA`、`PortD`） |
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
ip address 11.11.9.1/24
enable-ldp
exit
interface PortD
switchport mode trunk
mpls-vpls v1 vlan 100 stacking-vlan 400
mpls-vpls v1 vlan 200 stacking-vlan 400
mpls-vpls v1 vlan 300 stacking-vlan 500
exit
interface loopback0
ip address 11.11.1.1/32
exit
mpls vpls v1 100
vpls-peer 11.11.4.4 tagged control-word
exit
router rip
network 11.11.0.0/16
exit
router ldp
router-id 11.11.1.1
targeted-peer 11.11.4.4
transport-address 11.11.1.1
end
```

DUTB：

```text
configure terminal
interface PortA
no switchport
label-switching
ip address 11.11.9.2/24
enable-ldp
exit
interface PortD
switchport mode trunk
mpls-vpls v1 vlan 100 stacking-vlan 400
mpls-vpls v1 vlan 200 stacking-vlan 400
mpls-vpls v1 vlan 300 stacking-vlan 500
exit
interface loopback0
ip address 11.11.4.4/32
exit
mpls vpls v1 100
vpls-peer 11.11.1.1 tagged control-word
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
| 基线 | 下发初始配置 | 按 4.1 在 DUTA、DUTB 下发配置 | 所有配置命令均被接受，无错误回显 |
| 基线 | 等待就绪并检查 | DUTA：`show ldp session` | 在 60s 内轮询，回显包含 `11.11.4.4`、`OPERATIONAL` |
| 基线 | 等待就绪并检查 | DUTB：`show ldp session` | 在 60s 内轮询，回显包含 `11.11.1.1`、`OPERATIONAL` |
| 基线 | 等待就绪并检查 | DUTA：`show ldp vpls` | 在 60s 内轮询，回显包含 `Up` |
| 基线 | 等待就绪并检查 | DUTB：`show ldp vpls` | 在 60s 内轮询，回显包含 `Up` |
| 基线 | 等待就绪并检查 | DUTA：`show mpls vpls detail` | 在 60s 内轮询，回显包含 `11.11.4.4`、`TAG GED`、`S`、`Enable` |
| 基线 | 等待就绪并检查 | DUTB：`show mpls vpls detail` | 在 60s 内轮询，回显包含 `11.11.1.1`、`TAG GED`、`S`、`Enable` |
| 基线 | 查询并校验 | DUTA：`show running-config interface PortD` | 回显同时包含 `mpls-vpls v1 vlan 100 stacking-vlan 400`；`mpls-vpls v1 vlan 200 stacking-vlan 400`；`mpls-vpls v1 vlan 300 stacking-vlan 500` |
| 基线 | 查询并校验 | DUTB：`show running-config interface PortD` | 回显同时包含 `mpls-vpls v1 vlan 100 stacking-vlan 400`；`mpls-vpls v1 vlan 200 stacking-vlan 400`；`mpls-vpls v1 vlan 300 stacking-vlan 500` |
| 触发 | 下发触发/恢复配置 | DUTA：`monitor session 1 destination interface PortB；monitor session 1 source interface PortA tx` | 命令执行成功，DUTA 将 PortA 出方向流量镜像到 PortB |
| 发送 | 开启抓包 | StreamPort.C 开始抓包 | 抓包会话启动并进入监听状态 |
| 发送 | 开启抓包 | StreamPort.B 开始抓包 | 抓包会话启动并进入监听状态 |
| 发送 | 发送流量 | StreamPort.A 按 4.3 参数发送报文 | 报文按 4.3 参数发送并进入统计 |
| 观测 | 校验接收报文 | StreamPort.C 抓包匹配与计数检查 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面判据 |
| 观测 | 校验接收报文 | StreamPort.B 抓包匹配与计数检查 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面判据 |
| 发送 | 开启抓包 | StreamPort.A 开始抓包 | 抓包会话启动并进入监听状态 |
| 发送 | 发送流量 | StreamPort.B 按 4.3 参数发送报文 | 报文按 4.3 参数发送并进入统计 |
| 观测 | 校验接收报文 | StreamPort.A 抓包匹配与计数检查 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面判据 |
| 发送 | 开启抓包 | StreamPort.C 开始抓包 | 抓包会话启动并进入监听状态 |
| 发送 | 开启抓包 | StreamPort.B 开始抓包 | 抓包会话启动并进入监听状态 |
| 发送 | 发送流量 | StreamPort.A 按 4.3 参数发送报文 | 报文按 4.3 参数发送并进入统计 |
| 观测 | 校验接收报文 | StreamPort.C 抓包匹配与计数检查 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面判据 |
| 观测 | 校验接收报文 | StreamPort.B 抓包匹配与计数检查 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面判据 |
| 发送 | 开启抓包 | StreamPort.A 开始抓包 | 抓包会话启动并进入监听状态 |
| 发送 | 发送流量 | StreamPort.B 按 4.3 参数发送报文 | 报文按 4.3 参数发送并进入统计 |
| 观测 | 校验接收报文 | StreamPort.A 抓包匹配与计数检查 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面判据 |
| 发送 | 开启抓包 | StreamPort.C 开始抓包 | 抓包会话启动并进入监听状态 |
| 发送 | 开启抓包 | StreamPort.B 开始抓包 | 抓包会话启动并进入监听状态 |
| 发送 | 发送流量 | StreamPort.A 按 4.3 参数发送报文 | 报文按 4.3 参数发送并进入统计 |
| 观测 | 校验接收报文 | StreamPort.C 抓包匹配与计数检查 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面判据 |
| 观测 | 校验接收报文 | StreamPort.B 抓包匹配与计数检查 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面判据 |
| 发送 | 开启抓包 | StreamPort.A 开始抓包 | 抓包会话启动并进入监听状态 |
| 发送 | 发送流量 | StreamPort.B 按 4.3 参数发送报文 | 报文按 4.3 参数发送并进入统计 |
| 观测 | 校验接收报文 | StreamPort.A 抓包匹配与计数检查 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面判据 |
| 发送 | 开启抓包 | StreamPort.B 开始抓包 | 抓包会话启动并进入监听状态 |
| 发送 | 发送流量 | StreamPort.A 按 4.3 参数发送报文 | 报文按 4.3 参数发送并进入统计 |
| 观测 | 校验接收报文 | StreamPort.B 抓包匹配与计数检查 | 匹配报文数量 = 0 个，报文字段满足 4.4 协议报文面判据 |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.3 流量参数

- 发送方式：测试仪
- 发送端口：StreamPort.A、StreamPort.B
- 接收端口：StreamPort.C、StreamPort.B、StreamPort.A
- 报文特征（含帧长）：发送报文：Ethernet 目的 MAC 00:11:22:33:44:55，源 MAC 00:aa:bb:cc:dd:ee，类型 0x8100；VLAN 100，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2；Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 100，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2；Ethernet 目的 MAC 00:11:22:33:44:55，源 MAC 00:aa:bb:cc:dd:ee，类型 0x8100；VLAN 200，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2；Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 200，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2；Ethernet 目的 MAC 00:11:22:33:44:55，源 MAC 00:aa:bb:cc:dd:ee，类型 0x8100；VLAN 300，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2；Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 300，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2；Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 600，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2。接收匹配报文：Ethernet 类型 0x8847；MPLS 标签（S=1）；控制字（4 字节）；VLAN 400，内层类型 0x8100；VLAN 100，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2；Ethernet 目的 MAC 00:11:22:33:44:55，源 MAC 00:aa:bb:cc:dd:ee，类型 0x8100；VLAN 100，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2；Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 100，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2；Ethernet 类型 0x8847；MPLS 标签（S=1）；控制字（4 字节）；VLAN 400，内层类型 0x8100；VLAN 200，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2；Ethernet 目的 MAC 00:11:22:33:44:55，源 MAC 00:aa:bb:cc:dd:ee，类型 0x8100；VLAN 200，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2；Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 200，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2；Ethernet 类型 0x8847；MPLS 标签（S=1）；控制字（4 字节）；VLAN 500，内层类型 0x8100；VLAN 300，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2；Ethernet 目的 MAC 00:11:22:33:44:55，源 MAC 00:aa:bb:cc:dd:ee，类型 0x8100；VLAN 300，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2；Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 300，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2；Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 600，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2；帧长：显式指定字段之外按测试仪默认帧长封装
- 发送模式与速率：STEP 步进发送，共 7 个发送流，每个发送流 10 包
- 发送数量 / 时长：STEP 共发送 70 包；共 10 个接收匹配校验项，期望匹配数量依次为 10、10、10、10、10、10、10、10、10、0 个

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | DUTA：`show ldp session` | 在 60s 内轮询，回显包含 `11.11.4.4`、`OPERATIONAL` |
| 协议状态面 | DUTB：`show ldp session` | 在 60s 内轮询，回显包含 `11.11.1.1`、`OPERATIONAL` |
| 协议状态面 | DUTA：`show ldp vpls` | 在 60s 内轮询，回显包含 `Up` |
| 协议状态面 | DUTB：`show ldp vpls` | 在 60s 内轮询，回显包含 `Up` |
| 表项面 | DUTA：`show mpls vpls detail` | 在 60s 内轮询，回显包含 `11.11.4.4`、`TAG GED`、`S`、`Enable` |
| 表项面 | DUTB：`show mpls vpls detail` | 在 60s 内轮询，回显包含 `11.11.1.1`、`TAG GED`、`S`、`Enable` |
| 表项面 | DUTA：`show running-config interface PortD` | 回显同时包含 `mpls-vpls v1 vlan 100 stacking-vlan 400`；`mpls-vpls v1 vlan 200 stacking-vlan 400`；`mpls-vpls v1 vlan 300 stacking-vlan 500` |
| 表项面 | DUTB：`show running-config interface PortD` | 回显同时包含 `mpls-vpls v1 vlan 100 stacking-vlan 400`；`mpls-vpls v1 vlan 200 stacking-vlan 400`；`mpls-vpls v1 vlan 300 stacking-vlan 500` |
| 协议报文面 | StreamPort.C 抓包字段匹配（第 1 组） | 期望接收报文：Ethernet 类型 0x8847；MPLS 标签（S=1）；控制字（4 字节）；VLAN 400，内层类型 0x8100；VLAN 100，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2 |
| 转发面 | StreamPort.C 抓包计数统计（第 1 组） | 匹配报文数量 = 10 个 |
| 协议报文面 | StreamPort.B 抓包字段匹配（第 2 组） | 期望接收报文：Ethernet 目的 MAC 00:11:22:33:44:55，源 MAC 00:aa:bb:cc:dd:ee，类型 0x8100；VLAN 100，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2 |
| 转发面 | StreamPort.B 抓包计数统计（第 2 组） | 匹配报文数量 = 10 个 |
| 协议报文面 | StreamPort.A 抓包字段匹配（第 3 组） | 期望接收报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 100，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2 |
| 转发面 | StreamPort.A 抓包计数统计（第 3 组） | 匹配报文数量 = 10 个 |
| 协议报文面 | StreamPort.C 抓包字段匹配（第 4 组） | 期望接收报文：Ethernet 类型 0x8847；MPLS 标签（S=1）；控制字（4 字节）；VLAN 400，内层类型 0x8100；VLAN 200，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2 |
| 转发面 | StreamPort.C 抓包计数统计（第 4 组） | 匹配报文数量 = 10 个 |
| 协议报文面 | StreamPort.B 抓包字段匹配（第 5 组） | 期望接收报文：Ethernet 目的 MAC 00:11:22:33:44:55，源 MAC 00:aa:bb:cc:dd:ee，类型 0x8100；VLAN 200，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2 |
| 转发面 | StreamPort.B 抓包计数统计（第 5 组） | 匹配报文数量 = 10 个 |
| 协议报文面 | StreamPort.A 抓包字段匹配（第 6 组） | 期望接收报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 200，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2 |
| 转发面 | StreamPort.A 抓包计数统计（第 6 组） | 匹配报文数量 = 10 个 |
| 协议报文面 | StreamPort.C 抓包字段匹配（第 7 组） | 期望接收报文：Ethernet 类型 0x8847；MPLS 标签（S=1）；控制字（4 字节）；VLAN 500，内层类型 0x8100；VLAN 300，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2 |
| 转发面 | StreamPort.C 抓包计数统计（第 7 组） | 匹配报文数量 = 10 个 |
| 协议报文面 | StreamPort.B 抓包字段匹配（第 8 组） | 期望接收报文：Ethernet 目的 MAC 00:11:22:33:44:55，源 MAC 00:aa:bb:cc:dd:ee，类型 0x8100；VLAN 300，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2 |
| 转发面 | StreamPort.B 抓包计数统计（第 8 组） | 匹配报文数量 = 10 个 |
| 协议报文面 | StreamPort.A 抓包字段匹配（第 9 组） | 期望接收报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 300，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2 |
| 转发面 | StreamPort.A 抓包计数统计（第 9 组） | 匹配报文数量 = 10 个 |
| 协议报文面 | StreamPort.B 抓包字段匹配（第 10 组） | 期望接收报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 600，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2 |
| 转发面 | StreamPort.B 抓包计数统计（第 10 组） | 匹配报文数量 = 0 个 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |


判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

DUTA：

```text
configure terminal
no monitor session 1
interface PortA
disable-ldp
switchport
exit
interface PortD
no mpls-vpls v1 vlan 100 stacking-vlan 400
no mpls-vpls v1 vlan 200 stacking-vlan 400
no mpls-vpls v1 vlan 300 stacking-vlan 500
switchport mode access
exit
no interface loopback 0
no mpls vpls v1
no router rip
no router ldp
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
no mpls-vpls v1 vlan 100 stacking-vlan 400
no mpls-vpls v1 vlan 200 stacking-vlan 400
no mpls-vpls v1 vlan 300 stacking-vlan 500
switchport mode access
exit
no interface loopback 0
no mpls vpls v1
no router rip
no router ldp
end
```

清理后检查：

- 在 DUTA、DUTB 执行 `show running-config`，确认 4.1 与 4.2 中新增的配置对象均已删除，残留对象数 = 0。
- 清理命令返回成功，无 `% Invalid input`、`% Incomplete command` 等错误回显。

## 6. 执行与结果记录

- 结论：`Pass`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 步骤：基线 / 下发初始配置 | 所有配置命令均被接受，无错误回显 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `11.11.4.4`、`OPERATIONAL` | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `11.11.1.1`、`OPERATIONAL` | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `Up` | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `Up` | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `11.11.4.4`、`TAG GED`、`S`、`Enable` | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `11.11.1.1`、`TAG GED`、`S`、`Enable` | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 步骤：基线 / 查询并校验 | 回显同时包含 `mpls-vpls v1 vlan 100 stacking-vlan 400`；`mpls-vpls v1 vlan 200 stacking-vlan 400`；`mpls-vpls v1 vlan 300 stacking-vlan 500` | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 步骤：基线 / 查询并校验 | 回显同时包含 `mpls-vpls v1 vlan 100 stacking-vlan 400`；`mpls-vpls v1 vlan 200 stacking-vlan 400`；`mpls-vpls v1 vlan 300 stacking-vlan 500` | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 步骤：触发 / 下发触发/恢复配置 | 命令执行成功，DUTA 将 PortA 出方向流量镜像到 PortB | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 步骤：发送 / 开启抓包 | 抓包会话启动并进入监听状态 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 步骤：发送 / 开启抓包 | 抓包会话启动并进入监听状态 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 步骤：发送 / 发送流量 | 报文按 4.3 参数发送并进入统计 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 步骤：观测 / 校验接收报文 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面判据 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 步骤：观测 / 校验接收报文 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面判据 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 步骤：发送 / 开启抓包 | 抓包会话启动并进入监听状态 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 步骤：发送 / 发送流量 | 报文按 4.3 参数发送并进入统计 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 步骤：观测 / 校验接收报文 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面判据 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 步骤：发送 / 开启抓包 | 抓包会话启动并进入监听状态 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 步骤：发送 / 开启抓包 | 抓包会话启动并进入监听状态 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 步骤：发送 / 发送流量 | 报文按 4.3 参数发送并进入统计 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 步骤：观测 / 校验接收报文 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面判据 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 步骤：观测 / 校验接收报文 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面判据 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 步骤：发送 / 开启抓包 | 抓包会话启动并进入监听状态 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 步骤：发送 / 发送流量 | 报文按 4.3 参数发送并进入统计 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 步骤：观测 / 校验接收报文 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面判据 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 步骤：发送 / 开启抓包 | 抓包会话启动并进入监听状态 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 步骤：发送 / 开启抓包 | 抓包会话启动并进入监听状态 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 步骤：发送 / 发送流量 | 报文按 4.3 参数发送并进入统计 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 步骤：观测 / 校验接收报文 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面判据 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 步骤：观测 / 校验接收报文 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面判据 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 步骤：发送 / 开启抓包 | 抓包会话启动并进入监听状态 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 步骤：发送 / 发送流量 | 报文按 4.3 参数发送并进入统计 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 步骤：观测 / 校验接收报文 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面判据 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 步骤：发送 / 开启抓包 | 抓包会话启动并进入监听状态 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 步骤：发送 / 发送流量 | 报文按 4.3 参数发送并进入统计 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 步骤：观测 / 校验接收报文 | 匹配报文数量 = 0 个，报文字段满足 4.4 协议报文面判据 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留配置 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 观测：协议状态面 / DUTA：`show ldp session` | 在 60s 内轮询，回显包含 `11.11.4.4`、`OPERATIONAL` | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 观测：协议状态面 / DUTB：`show ldp session` | 在 60s 内轮询，回显包含 `11.11.1.1`、`OPERATIONAL` | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 观测：协议状态面 / DUTA：`show ldp vpls` | 在 60s 内轮询，回显包含 `Up` | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 观测：协议状态面 / DUTB：`show ldp vpls` | 在 60s 内轮询，回显包含 `Up` | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 观测：表项面 / DUTA：`show mpls vpls detail` | 在 60s 内轮询，回显包含 `11.11.4.4`、`TAG GED`、`S`、`Enable` | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 观测：表项面 / DUTB：`show mpls vpls detail` | 在 60s 内轮询，回显包含 `11.11.1.1`、`TAG GED`、`S`、`Enable` | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 观测：表项面 / DUTA：`show running-config interface PortD` | 回显同时包含 `mpls-vpls v1 vlan 100 stacking-vlan 400`；`mpls-vpls v1 vlan 200 stacking-vlan 400`；`mpls-vpls v1 vlan 300 stacking-vlan 500` | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 观测：表项面 / DUTB：`show running-config interface PortD` | 回显同时包含 `mpls-vpls v1 vlan 100 stacking-vlan 400`；`mpls-vpls v1 vlan 200 stacking-vlan 400`；`mpls-vpls v1 vlan 300 stacking-vlan 500` | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 观测：协议报文面 / StreamPort.C 抓包字段匹配（第 1 组） | 期望接收报文：Ethernet 类型 0x8847；MPLS 标签（S=1）；控制字（4 字节）；VLAN 400，内层类型 0x8100；VLAN 100，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 观测：转发面 / StreamPort.C 抓包计数统计（第 1 组） | 匹配报文数量 = 10 个 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 观测：协议报文面 / StreamPort.B 抓包字段匹配（第 2 组） | 期望接收报文：Ethernet 目的 MAC 00:11:22:33:44:55，源 MAC 00:aa:bb:cc:dd:ee，类型 0x8100；VLAN 100，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 观测：转发面 / StreamPort.B 抓包计数统计（第 2 组） | 匹配报文数量 = 10 个 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 观测：协议报文面 / StreamPort.A 抓包字段匹配（第 3 组） | 期望接收报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 100，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 观测：转发面 / StreamPort.A 抓包计数统计（第 3 组） | 匹配报文数量 = 10 个 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 观测：协议报文面 / StreamPort.C 抓包字段匹配（第 4 组） | 期望接收报文：Ethernet 类型 0x8847；MPLS 标签（S=1）；控制字（4 字节）；VLAN 400，内层类型 0x8100；VLAN 200，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 观测：转发面 / StreamPort.C 抓包计数统计（第 4 组） | 匹配报文数量 = 10 个 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 观测：协议报文面 / StreamPort.B 抓包字段匹配（第 5 组） | 期望接收报文：Ethernet 目的 MAC 00:11:22:33:44:55，源 MAC 00:aa:bb:cc:dd:ee，类型 0x8100；VLAN 200，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 观测：转发面 / StreamPort.B 抓包计数统计（第 5 组） | 匹配报文数量 = 10 个 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 观测：协议报文面 / StreamPort.A 抓包字段匹配（第 6 组） | 期望接收报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 200，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 观测：转发面 / StreamPort.A 抓包计数统计（第 6 组） | 匹配报文数量 = 10 个 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 观测：协议报文面 / StreamPort.C 抓包字段匹配（第 7 组） | 期望接收报文：Ethernet 类型 0x8847；MPLS 标签（S=1）；控制字（4 字节）；VLAN 500，内层类型 0x8100；VLAN 300，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 观测：转发面 / StreamPort.C 抓包计数统计（第 7 组） | 匹配报文数量 = 10 个 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 观测：协议报文面 / StreamPort.B 抓包字段匹配（第 8 组） | 期望接收报文：Ethernet 目的 MAC 00:11:22:33:44:55，源 MAC 00:aa:bb:cc:dd:ee，类型 0x8100；VLAN 300，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 观测：转发面 / StreamPort.B 抓包计数统计（第 8 组） | 匹配报文数量 = 10 个 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 观测：协议报文面 / StreamPort.A 抓包字段匹配（第 9 组） | 期望接收报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 300，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 观测：转发面 / StreamPort.A 抓包计数统计（第 9 组） | 匹配报文数量 = 10 个 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 观测：协议报文面 / StreamPort.B 抓包字段匹配（第 10 组） | 期望接收报文：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:a0:0a:00:66，类型 0x8100；VLAN 600，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 观测：转发面 / StreamPort.B 抓包计数统计（第 10 组） | 匹配报文数量 = 0 个 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0120` | `Pass` | 配置、状态、转发与清理均满足判据 | 自动化执行日志 |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
