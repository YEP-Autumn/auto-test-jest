# MLAG 成员链路将流量从 A 侧转发到下游 C

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：MLAG 成员链路将流量从 A 侧转发到下游 C
- 所属特性 / 分组：`03-ETHERNET` / `16-mlag`
- 级别：P1
- 类型：流量

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default` |
| 软件版本 | 支持本用例特性的软件版本，且接受 4.1 中全部命令 |
| License | 无 |
| 端口数量 | 至少 4 个可配置接口 |
| 测试仪端口数量 | 2 个（StreamPort.A、StreamPort.B） |

## 2. 组网与拓扑

```text
                        +----------+                   +----------+
StreamPort.A <=> PortD--|   DUTA   |--PortA <=> PortA--|   DUTB   |
                        +-+-----+--+                   +----+-----+
                          |     |                           |
                        PortB PortC                         |
                          |     |                         PortB
                        PortB PortC                         |
                          |     |                           |
                        +-+-----+--+                        |
StreamPort.B <=> PortD--|   DUTC   |--PortA-----------------+
                        +----------+
```

| 设备 | 接口 | 对端设备 | 对端接口 |
| --- | --- | --- | --- |
| 测试仪 | StreamPort.A | DUTA | PortD |
| DUTA | PortA | DUTB | PortA |
| DUTA | PortB | DUTC | PortB |
| DUTA | PortC | DUTC | PortC |
| DUTB | PortB | DUTC | PortA |
| DUTC | PortD | 测试仪 | StreamPort.B |

## 3. 预置条件

### 3.1 初始状态

- 初始状态：DUT 接口处于默认二层状态；本用例涉及的 VLAN、VRF、协议进程、静态路由、ACL、QoS 对象及隧道均为空；测试仪端口（StreamPort.A、StreamPort.B）已按第 2 章拓扑连接；设备可通过管理网或带内口登录并进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
vlan database
vlan 10
vlan 100
exit
interface PortA
switchport mode trunk
switchport trunk allowed vlan add 10
switchport trunk allowed vlan add 100
exit
interface vlan100
ip address 10.0.0.1/24
exit
interface PortB
no shutdown
channel-group 1 mode active
exit
interface agg1
switchport mode access
switchport access vlan 10
mlag 1
exit
interface PortC
shutdown
exit
interface PortD
switchport mode access
switchport access vlan 10
exit
mlag configuration
peer-address 10.0.0.2
peer-link PortA
end
```

DUTB：

```text
configure terminal
vlan database
vlan 10
vlan 100
exit
interface PortA
switchport mode trunk
switchport trunk allowed vlan add 10
switchport trunk allowed vlan add 100
exit
interface vlan100
ip address 10.0.0.2/24
exit
interface PortB
no shutdown
channel-group 1 mode active
exit
interface agg1
switchport mode access
switchport access vlan 10
mlag 1
exit
interface PortC
shutdown
exit
interface PortD
switchport mode access
switchport access vlan 10
exit
mlag configuration
peer-address 10.0.0.1
peer-link PortA
end
```

DUTC：

```text
configure terminal
vlan database
vlan 10
exit
interface PortA
no shutdown
channel-group 1 mode active
exit
interface PortB
no shutdown
channel-group 1 mode active
exit
interface agg1
switchport mode access
switchport access vlan 10
exit
interface PortC
shutdown
exit
interface PortD
switchport mode access
switchport access vlan 10
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 下发初始配置 | 按 4.1 在 DUTA、DUTB、DUTC 下发配置 | 所有配置命令均被接受，无错误回显 |
| 基线 | 等待就绪并检查 | DUTA：`show mlag peer` | 在 60s 内轮询，回显包含 `MLAG state = Established` |
| 基线 | 等待就绪并检查 | DUTB：`show mlag peer` | 在 60s 内轮询，回显包含 `MLAG state = Established` |
| 发送 | 开启抓包 | StreamPort.B 开始抓包 | 抓包会话启动并进入监听状态 |
| 发送 | 发送流量 | StreamPort.A 按 4.3 参数发送报文 | 报文按 4.3 参数发送并进入统计 |
| 观测 | 校验接收报文 | StreamPort.B 抓包匹配与计数检查 | 匹配报文数量 = 20 个，报文字段满足 4.4 协议报文面判据 |
| 恢复 | 恢复初始配置（DUTA） | DUTA：`configure terminal；no mlag configuration；interface agg1；no mlag；exit；interface PortB；no channel-group；exit；interface PortC；no shutdown；exit；interface vlan100；exit；no interface vlan100；interface PortA；switchport mode access；exit；vlan database；no vlan 10；no vlan 100；exit；end` | 恢复命令执行成功，DUTA 上 MLAG、聚合组、VLAN 与三层接口配置已删除，端口恢复初始二层模式 |
| 恢复 | 恢复初始配置（DUTB） | DUTB：`configure terminal；no mlag configuration；interface agg1；no mlag；exit；interface PortB；no channel-group；no shutdown；exit；interface PortC；no shutdown；exit；no interface vlan100；interface PortA；switchport mode access；exit；vlan database；no vlan 10；no vlan 100；exit；end` | 恢复命令执行成功，DUTB 上 MLAG、聚合组、VLAN 与三层接口配置已删除，端口恢复初始二层模式 |
| 恢复 | 恢复初始配置（DUTC） | DUTC：`configure terminal；interface PortB；no channel-group；exit；interface PortA；no channel-group；no shutdown；exit；interface PortC；no shutdown；exit；vlan database；no vlan 10；exit；end` | 恢复命令执行成功，DUTC 上 MLAG、聚合组、VLAN 与三层接口配置已删除，端口恢复初始二层模式 |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.3 流量参数

- 发送方式：测试仪
- 发送端口：StreamPort.A
- 接收端口：StreamPort.B
- 报文特征（含帧长）：发送报文：Ethernet 目的 MAC 0011.2233.4466，源 MAC 0011.2233.4455，类型 0x0800；IPv4 10.1.0.1 → 10.2.0.1。接收匹配报文：Ethernet 目的 MAC 0011.2233.4466，源 MAC 0011.2233.4455，类型 0x0800；IPv4 10.1.0.1 → 10.2.0.1；帧长：显式指定字段之外按测试仪默认帧长封装
- 发送模式与速率：STEP 步进发送，发送数量 20 包
- 发送数量 / 时长：STEP 发送 20 包；接收匹配数量 = 20 个

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | DUTA：`show mlag peer` | 在 60s 内轮询，回显包含 `MLAG state = Established` |
| 协议状态面 | DUTB：`show mlag peer` | 在 60s 内轮询，回显包含 `MLAG state = Established` |
| 协议报文面 | StreamPort.B 抓包字段匹配 | 期望接收报文：Ethernet 目的 MAC 0011.2233.4466，源 MAC 0011.2233.4455，类型 0x0800；IPv4 10.1.0.1 → 10.2.0.1 |
| 转发面 | StreamPort.B 抓包计数统计 | 匹配报文数量 = 20 个 |
| 恢复 / 资源面 | DUTA：`configure terminal；no mlag configuration；interface agg1；no mlag；exit；interface PortB；no channel-group；exit；interface PortC；no shutdown；exit；interface vlan100；exit；no interface vlan100；interface PortA；switchport mode access；exit；vlan database；no vlan 10；no vlan 100；exit；end`；清理后执行 `show running-config` | 恢复命令执行成功，DUTA 运行配置不含 MLAG、agg1、VLAN 10/100 与 vlan100 配置，端口恢复初始二层模式 |
| 恢复 / 资源面 | DUTB：`configure terminal；no mlag configuration；interface agg1；no mlag；exit；interface PortB；no channel-group；no shutdown；exit；interface PortC；no shutdown；exit；no interface vlan100；interface PortA；switchport mode access；exit；vlan database；no vlan 10；no vlan 100；exit；end`；清理后执行 `show running-config` | 恢复命令执行成功，DUTB 运行配置不含 MLAG、agg1、VLAN 10/100 与 vlan100 配置，端口恢复初始二层模式 |
| 恢复 / 资源面 | DUTC：`configure terminal；interface PortB；no channel-group；exit；interface PortA；no channel-group；no shutdown；exit；interface PortC；no shutdown；exit；vlan database；no vlan 10；exit；end`；清理后执行 `show running-config` | 恢复命令执行成功，DUTC 运行配置不含 MLAG、agg1、VLAN 10/100 与 vlan100 配置，端口恢复初始二层模式 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

本用例在 4.2 恢复阶段下发以下配置恢复初始状态，无需额外清理命令。

DUTA：

```text
configure terminal
no mlag configuration
interface agg1
no mlag
exit
interface PortB
no channel-group
exit
interface PortC
no shutdown
exit
interface vlan100
exit
no interface vlan100
interface PortA
switchport mode access
exit
vlan database
no vlan 10
no vlan 100
exit
end
```

DUTB：

```text
configure terminal
no mlag configuration
interface agg1
no mlag
exit
interface PortB
no channel-group
no shutdown
exit
interface PortC
no shutdown
exit
no interface vlan100
interface PortA
switchport mode access
exit
vlan database
no vlan 10
no vlan 100
exit
end
```

DUTC：

```text
configure terminal
interface PortB
no channel-group
exit
interface PortA
no channel-group
no shutdown
exit
interface PortC
no shutdown
exit
vlan database
no vlan 10
exit
end
```

清理后检查：

- 在 DUTA、DUTB、DUTC 执行 `show running-config`，确认 MLAG、agg1、VLAN 10/100、vlan100 与端口 trunk/access 配置均已恢复为 3.1 初始状态，残留对象数 = 0。
- 执行 `show mlag peer`，确认 MLAG 会话已拆除且配置不存在。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 步骤：基线 / 下发初始配置 | 所有配置命令均被接受，无错误回显 |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `MLAG state = Established` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `MLAG state = Established` |  |  |  |
| 步骤：发送 / 开启抓包 | 抓包会话启动并进入监听状态 |  |  |  |
| 步骤：发送 / 发送流量 | 报文按 4.3 参数发送并进入统计 |  |  |  |
| 步骤：观测 / 校验接收报文 | 匹配报文数量 = 20 个，报文字段满足 4.4 协议报文面判据 |  |  |  |
| 步骤：恢复 / 恢复初始配置（DUTA） | 恢复命令执行成功，DUTA 上 MLAG、聚合组、VLAN 与三层接口配置已删除，端口恢复初始二层模式 |  |  |  |
| 步骤：恢复 / 恢复初始配置（DUTB） | 恢复命令执行成功，DUTB 上 MLAG、聚合组、VLAN 与三层接口配置已删除，端口恢复初始二层模式 |  |  |  |
| 步骤：恢复 / 恢复初始配置（DUTC） | 恢复命令执行成功，DUTC 上 MLAG、聚合组、VLAN 与三层接口配置已删除，端口恢复初始二层模式 |  |  |  |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 观测：协议状态面 / DUTA：`show mlag peer` | 在 60s 内轮询，回显包含 `MLAG state = Established` |  |  |  |
| 观测：协议状态面 / DUTB：`show mlag peer` | 在 60s 内轮询，回显包含 `MLAG state = Established` |  |  |  |
| 观测：协议报文面 / StreamPort.B 抓包字段匹配 | 期望接收报文：Ethernet 目的 MAC 0011.2233.4466，源 MAC 0011.2233.4455，类型 0x0800；IPv4 10.1.0.1 → 10.2.0.1 |  |  |  |
| 观测：转发面 / StreamPort.B 抓包计数统计 | 匹配报文数量 = 20 个 |  |  |  |
| 观测：恢复 / 资源面 / DUTA：`configure terminal；no mlag configuration；interface agg1；no mlag；exit；interface PortB；no channel-group；exit；interface PortC；no shutdown；exit；interface vlan100；exit；no interface vlan100；interface PortA；switchport mode access；exit；vlan database；no vlan 10；no vlan 100；exit；end`；清理后执行 `show running-config` | 恢复命令执行成功，DUTA 运行配置不含 MLAG、agg1、VLAN 10/100 与 vlan100 配置，端口恢复初始二层模式 |  |  |  |
| 观测：恢复 / 资源面 / DUTB：`configure terminal；no mlag configuration；interface agg1；no mlag；exit；interface PortB；no channel-group；no shutdown；exit；interface PortC；no shutdown；exit；no interface vlan100；interface PortA；switchport mode access；exit；vlan database；no vlan 10；no vlan 100；exit；end`；清理后执行 `show running-config` | 恢复命令执行成功，DUTB 运行配置不含 MLAG、agg1、VLAN 10/100 与 vlan100 配置，端口恢复初始二层模式 |  |  |  |
| 观测：恢复 / 资源面 / DUTC：`configure terminal；interface PortB；no channel-group；exit；interface PortA；no channel-group；no shutdown；exit；interface PortC；no shutdown；exit；vlan database；no vlan 10；exit；end`；清理后执行 `show running-config` | 恢复命令执行成功，DUTC 运行配置不含 MLAG、agg1、VLAN 10/100 与 vlan100 配置，端口恢复初始二层模式 |  |  |  |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
