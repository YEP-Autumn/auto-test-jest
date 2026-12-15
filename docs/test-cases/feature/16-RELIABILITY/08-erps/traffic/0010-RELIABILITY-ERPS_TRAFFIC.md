# ERPS 主链路故障后保护端口放开并继续转发流量

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：ERPS 主链路故障后保护端口放开并继续转发流量
- 所属特性 / 分组：`16-RELIABILITY` / `08-erps`
- 级别：P1
- 类型：流量

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default` |
| 软件版本 | 支持本用例特性的软件版本，且接受 4.1 中全部命令 |
| License | 无 |
| 端口数量 | 至少 3 个可配置接口 |
| 测试仪端口数量 | 2 个（StreamPort.A、StreamPort.B） |

## 2. 组网与拓扑

```text
                        +--------+                   +--------+
                        |        |--PortA <=> PortA--|        |
StreamPort.A <=> PortD--|  DUTA  |                   |  DUTB  |--PortD <=> StreamPort.B
                        |        |--PortB <=> PortB--|        |
                        +--------+                   +--------+
```

| 设备 | 接口 | 对端设备 | 对端接口 |
| --- | --- | --- | --- |
| 测试仪 | StreamPort.A | DUTA | PortD |
| DUTA | PortA | DUTB | PortA |
| DUTA | PortB | DUTB | PortB |
| DUTB | PortD | 测试仪 | StreamPort.B |

## 3. 预置条件

### 3.1 初始状态

- 初始状态：DUT 接口处于默认二层状态；本用例涉及的 VLAN、VRF、协议进程、静态路由、ACL、QoS 对象及隧道均为空；测试仪端口（StreamPort.A、StreamPort.B）已按第 2 章拓扑连接；设备可通过管理网或带内口登录并进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
no ip igmp snooping
vlan database
vlan 100
exit
spanning-tree mode mstp
spanning-tree mst configuration
instance 1 vlan 100
exit
interface PortA
switchport mode trunk
switchport trunk allowed vlan add 100
spanning-tree port disable
exit
interface PortB
switchport mode trunk
switchport trunk allowed vlan add 100
spanning-tree port disable
exit
interface PortD
switchport mode access
switchport access vlan 100
exit
erps 1 ring1
erps 1 primary control vlan 100
erps 1 ring 1 level primary
erps 1 ring 1 mode master
erps 1 ring 1 primary interface PortA
erps 1 ring 1 secondary interface PortB
erps 1 mstp instance 1
erps 1 enable
erps 1 ring 1 enable
end
```

DUTB：

```text
configure terminal
vlan database
vlan 100
exit
spanning-tree mode mstp
spanning-tree mst configuration
instance 1 vlan 100
exit
interface PortA
switchport mode trunk
switchport trunk allowed vlan add 100
spanning-tree port disable
exit
interface PortB
switchport mode trunk
switchport trunk allowed vlan add 100
spanning-tree port disable
shutdown
exit
interface PortD
switchport mode access
switchport access vlan 100
exit
erps 1 ring1
erps 1 primary control vlan 100
erps 1 ring 1 level primary
erps 1 ring 1 mode transit
erps 1 ring 1 primary interface PortA
erps 1 ring 1 secondary interface PortB
erps 1 mstp instance 1
erps 1 enable
erps 1 ring 1 enable
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 下发初始配置 | 按 4.1 在 DUTA 下发配置 | 所有配置命令均被接受，无错误回显 |
| 基线 | 关闭 IGMP Snooping | DUTB：`configure terminal；no ip igmp snooping；end` | 命令执行成功，IGMP Snooping 已关闭，无错误回显 |
| 基线 | 下发初始配置 | 按 4.1 在 DUTB 下发配置 | 所有配置命令均被接受，无错误回显 |
| 等待 | 固定等待 | 等待 5s | 等待期间保持流量与设备状态，等待结束后继续观测 |
| 触发 | 下发触发/恢复配置 | DUTA：`interface PortA；shutdown` | 命令执行成功，DUTA PortA 进入 down 状态，触发 ERPS 倒换 |
| 恢复 | 下发触发/恢复配置 | DUTB：`interface PortB；no shutdown` | 命令执行成功，DUTB PortB 恢复 up 状态，触发 ERPS 回切 |
| 等待 | 固定等待 | 等待 10s | 等待期间保持流量与设备状态，等待结束后继续观测 |
| 观测 | 查询并校验 | DUTA：`show erps 1` | 回显包含 `secondary interface name: PortB` |
| 发送 | 开启抓包 | StreamPort.B 开始抓包 | 抓包会话启动并进入监听状态 |
| 发送 | 发送流量 | StreamPort.A 按 4.3 参数发送报文 | 报文按 4.3 参数发送并进入统计 |
| 观测 | 校验接收报文 | StreamPort.B 抓包匹配与计数检查 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面判据 |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |
### 4.3 流量参数

- 发送方式：测试仪
- 发送端口：StreamPort.A
- 接收端口：StreamPort.B
- 报文特征（含帧长）：发送报文：Ethernet 目的 MAC 0011.2233.4466，源 MAC 0011.2233.4455，类型 0x0800；IPv4 10.10.0.1 → 10.10.0.2。接收匹配报文：Ethernet 目的 MAC 0011.2233.4466，源 MAC 0011.2233.4455，类型 0x0800；IPv4 10.10.0.1 → 10.10.0.2；帧长：显式指定字段之外按测试仪默认帧长封装
- 发送模式与速率：STEP 步进发送，发送数量 10 包
- 发送数量 / 时长：STEP 发送 10 包；接收匹配数量 = 10 个；中途等待 5s；中途等待 10s

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | DUTA：`show erps 1` | 回显包含 `secondary interface name: PortB` |
| 协议报文面 | StreamPort.B 抓包字段匹配 | 期望接收报文：Ethernet 目的 MAC 0011.2233.4466，源 MAC 0011.2233.4455，类型 0x0800；IPv4 10.10.0.1 → 10.10.0.2 |
| 转发面 | StreamPort.B 抓包计数统计 | 匹配报文数量 = 10 个 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。
## 5. 清理

DUTA：

```text
configure terminal
no erps 1
spanning-tree mst configuration
no instance 1
exit
spanning-tree mode rstp
interface PortA
no shutdown
spanning-tree port enable
switchport mode access
exit
interface PortB
spanning-tree port enable
switchport mode access
exit
interface PortD
no switchport access vlan
switchport mode access
exit
vlan database
no vlan 100
exit
ip igmp snooping
end
```

DUTB：

```text
configure terminal
no erps 1
spanning-tree mst configuration
no instance 1
exit
spanning-tree mode rstp
interface PortA
spanning-tree port enable
switchport mode access
exit
interface PortB
no shutdown
spanning-tree port enable
switchport mode access
exit
interface PortD
no switchport access vlan
switchport mode access
exit
vlan database
no vlan 100
exit
end
```

DUTB（清理后恢复 IGMP Snooping）：

```text
configure terminal
ip igmp snooping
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
| 步骤：基线 / 关闭 IGMP Snooping | 命令执行成功，IGMP Snooping 已关闭，无错误回显 |  |  |  |
| 步骤：基线 / 下发初始配置 | 所有配置命令均被接受，无错误回显 |  |  |  |
| 步骤：等待 / 固定等待 | 等待期间保持流量与设备状态，等待结束后继续观测 |  |  |  |
| 步骤：触发 / 下发触发/恢复配置 | 命令执行成功，DUTA PortA 进入 down 状态，触发 ERPS 倒换 |  |  |  |
| 步骤：恢复 / 下发触发/恢复配置 | 命令执行成功，DUTB PortB 恢复 up 状态，触发 ERPS 回切 |  |  |  |
| 步骤：等待 / 固定等待 | 等待期间保持流量与设备状态，等待结束后继续观测 |  |  |  |
| 步骤：观测 / 查询并校验 | 回显包含 `secondary interface name: PortB` |  |  |  |
| 步骤：发送 / 开启抓包 | 抓包会话启动并进入监听状态 |  |  |  |
| 步骤：发送 / 发送流量 | 报文按 4.3 参数发送并进入统计 |  |  |  |
| 步骤：观测 / 校验接收报文 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面判据 |  |  |  |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 观测：协议状态面 / DUTA：`show erps 1` | 回显包含 `secondary interface name: PortB` |  |  |  |
| 观测：协议报文面 / StreamPort.B 抓包字段匹配 | 期望接收报文：Ethernet 目的 MAC 0011.2233.4466，源 MAC 0011.2233.4455，类型 0x0800；IPv4 10.10.0.1 → 10.10.0.2 |  |  |  |
| 观测：转发面 / StreamPort.B 抓包计数统计 | 匹配报文数量 = 10 个 |  |  |  |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
