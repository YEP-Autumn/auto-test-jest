# 测试MPLS AC入口支持agg接口对MPLS内层vlan进行负载均衡

## 1. 基本信息

- 用例编号：`0150`
- 用例标题：测试MPLS AC入口支持agg接口对MPLS内层vlan进行负载均衡
- 所属特性 / 分组：`19-MPLS` / `02-mpls_basic` / `07-mpls_load_balance`
- 级别：P1
- 类型：流量

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`mpls` |
| 软件版本 | 支持本用例特性的软件版本，且接受 4.1 中全部命令 |
| License | 支持MPLS 负载分担相关命令 |
| 端口数量 | DUTA、DUTB 各至少 3 个可配置接口，DUTC 至少 2 个可配置接口 |
| 测试仪端口数量 | 2 个（StreamPort.A、StreamPort.B） |


能力缺口：当前设备 AC 入口 VPLS 内层 VLAN 哈希不生效，静态/动态 LAG、单层/QinQ 以及 16 个 VLAN 流均仅从 agg1 的单成员发出（同拓扑 eth-type 哈希正常，排除 LAG 与测试仪问题）；本用例结论记为 `Blocked`。待设备/镜像支持或确认 AC 入口 VLAN 哈希命令后复测。

## 2. 组网与拓扑

```text
                        +--------+                   +--------+
                        |        |--PortA <=> PortA--|        |
StreamPort.A <=> PortD--|  DUTA  |                   |  DUTB  |--PortB--+
                        |        |--PortC <=> PortC--|        |         |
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
| DUTA | PortC | DUTB | PortC |
| DUTB | PortB | DUTC | PortB |
| DUTC | PortD | 测试仪 | StreamPort.B |

## 3. 预置条件

### 3.1 初始状态

- 初始状态：DUT 接口处于默认二层状态；本用例涉及的 VLAN、VRF、协议进程、静态路由、ACL、QoS 对象及隧道均为空；测试仪端口（StreamPort.A、StreamPort.B）已按第 2 章拓扑连接；设备可通过管理网或带内口登录并进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
interface PortA
no switchport
static-channel-group 1
exit
interface PortC
no switchport
static-channel-group 1
exit
interface agg1
label-switching
ip address 11.11.9.1/24
enable-ldp
exit
interface PortD
switchport mode trunk
mpls-vpls v1 vlan 2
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
no mpls parser control-word exist
hash-field mpls
vpls inner-layer2 vlan
exit
hash-value global
port-channel select mpls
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
static-channel-group 1
exit
interface PortC
no switchport
static-channel-group 1
exit
interface agg1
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
| 基线 | 清除历史统计（建立计数基线） | DUTA：`clear counters` | 命令执行成功，接口历史发送计数清零，后续以清零后的计数作为负载分担判定基线 |
| 基线 | 下发初始配置 | 按 4.1 在 DUTA、DUTB、DUTC 下发配置 | 所有配置命令均被接受，无错误回显 |
| 基线 | 等待就绪并检查 | DUTB：`show ldp session` | 在 60s 内轮询，回显包含 `11.11.1.1`、`OPERATIONAL` |
| 基线 | 等待就绪并检查 | DUTB：`show ldp session` | 在 90s 内轮询，回显包含 `11.11.4.4`、`OPERATIONAL` |
| 基线 | 等待就绪并检查 | DUTA：`show ldp vpls` | 在 60s 内轮询，回显包含 `Up ethernet` |
| 基线 | 等待就绪并检查 | DUTC：`show ldp vpls` | 在 60s 内轮询，回显包含 `Up ethernet` |
| 发送 | 发送流量 | StreamPort.A 按 4.3 参数依次发送 16 组 VLAN 流（内层 VLAN 100-115） | 每组 100 包，共 1600 包按 4.3 参数发送并进入统计 |
| 观测 | 校验接口发送计数 | DUTA：`show interface PortA`；`show interface PortC` | 清除统计后，DUTA 上 `show interface PortA` 与 `show interface PortC` 回显均可解析 `Transmitted 单播计数`；PortA 发送单播计数 > 100、PortC 发送单播计数 > 100、两端口合计 > 1000，且两端口较小计数 / 合计 >= 0.1（16 组 VLAN 流均参与哈希） |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.3 流量参数

- 发送方式：测试仪
- 发送端口：StreamPort.A
- 接收端口：无
- 报文特征（含帧长）：发送报文：Ethernet 目的 MAC 00:00:00:00:00:ee，源 MAC 00:00:00:00:00:66，类型 0x8100；VLAN 2，内层类型 0x8100；内层 VLAN 100-115（逐流递增），内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2；帧长：显式指定字段之外按测试仪默认帧长封装
- 发送模式与速率：STEP 步进发送，共 16 组流（内层 VLAN 100-115），每组 100 包
- 发送数量 / 时长：STEP 共发送 1600 包（每组 100 包）

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | DUTB：`show ldp session` | 在 60s 内轮询，回显包含 `11.11.1.1`、`OPERATIONAL` |
| 协议状态面 | DUTB：`show ldp session` | 在 90s 内轮询，回显包含 `11.11.4.4`、`OPERATIONAL` |
| 协议状态面 | DUTA：`show ldp vpls` | 在 60s 内轮询，回显包含 `Up ethernet` |
| 协议状态面 | DUTC：`show ldp vpls` | 在 60s 内轮询，回显包含 `Up ethernet` |
| 表项面 | DUTA、DUTB、DUTC：配置表项检查 | 4.1 中新增的配置对象已建立并写入设备运行配置/表项，无错误回显 |
| 计数 / 告警面 | DUTA：告警与日志检查 | 设备无新增异常告警或错误日志 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |
| 转发面 | DUTA：`show interface PortA`；`show interface PortC` | 清除统计后，DUTA 上 `show interface PortA` 与 `show interface PortC` 回显均可解析 `Transmitted 单播计数`；PortA 发送单播计数 > 100、PortC 发送单播计数 > 100、两端口合计 > 1000，且两端口较小计数 / 合计 >= 0.1（16 组 VLAN 流均参与哈希） |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

DUTA：

```text
configure terminal
interface PortA
no static-channel-group
switchport
exit
interface PortC
no static-channel-group
switchport
exit
interface PortD
no mpls-vpls v1
switchport mode access
exit
no interface loopback 0
no mpls vpls v1
no router rip
no router ldp
end
configure terminal
mpls parser control-word exist
hash-value global
no port-channel select
exit
no hash-field mpls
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
no static-channel-group
switchport
exit
interface PortC
no static-channel-group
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

- 结论：`Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 步骤：基线 / 清除历史统计（建立计数基线） | 命令执行成功，接口历史发送计数清零，后续以清零后的计数作为负载分担判定基线 | 当前设备 AC 入口 VPLS 内层 VLAN 哈希不生效：静态/动态 LAG、单层/QinQ、16 个 VLAN 流均只走 agg1 单成员（未执行） | `Blocked` | 环境能力核验与历史实测记录 |
| 步骤：基线 / 下发初始配置 | 所有配置命令均被接受，无错误回显 | 当前设备 AC 入口 VPLS 内层 VLAN 哈希不生效：静态/动态 LAG、单层/QinQ、16 个 VLAN 流均只走 agg1 单成员（未执行） | `Blocked` | 环境能力核验与历史实测记录 |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `11.11.1.1`、`OPERATIONAL` | 当前设备 AC 入口 VPLS 内层 VLAN 哈希不生效：静态/动态 LAG、单层/QinQ、16 个 VLAN 流均只走 agg1 单成员（未执行） | `Blocked` | 环境能力核验与历史实测记录 |
| 步骤：基线 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `11.11.4.4`、`OPERATIONAL` | 当前设备 AC 入口 VPLS 内层 VLAN 哈希不生效：静态/动态 LAG、单层/QinQ、16 个 VLAN 流均只走 agg1 单成员（未执行） | `Blocked` | 环境能力核验与历史实测记录 |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `Up ethernet` | 当前设备 AC 入口 VPLS 内层 VLAN 哈希不生效：静态/动态 LAG、单层/QinQ、16 个 VLAN 流均只走 agg1 单成员（未执行） | `Blocked` | 环境能力核验与历史实测记录 |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `Up ethernet` | 当前设备 AC 入口 VPLS 内层 VLAN 哈希不生效：静态/动态 LAG、单层/QinQ、16 个 VLAN 流均只走 agg1 单成员（未执行） | `Blocked` | 环境能力核验与历史实测记录 |
| 步骤：发送 / 发送流量 | 每组 100 包，共 1600 包按 4.3 参数发送并进入统计 | 当前设备 AC 入口 VPLS 内层 VLAN 哈希不生效：静态/动态 LAG、单层/QinQ、16 个 VLAN 流均只走 agg1 单成员（未执行） | `Blocked` | 环境能力核验与历史实测记录 |
| 步骤：观测 / 校验接口发送计数 | 清除统计后，DUTA 上 `show interface PortA` 与 `show interface PortC` 回显均可解析 `Transmitted 单播计数`；PortA 发送单播计数 > 100、PortC 发送单播计数 > 100、两端口合计 > 1000，且两端口较小计数 / 合计 >= 0.1（16 组 VLAN 流均参与哈希） | 当前设备 AC 入口 VPLS 内层 VLAN 哈希不生效：静态/动态 LAG、单层/QinQ、16 个 VLAN 流均只走 agg1 单成员（未执行） | `Blocked` | 环境能力核验与历史实测记录 |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留配置 | 当前设备 AC 入口 VPLS 内层 VLAN 哈希不生效：静态/动态 LAG、单层/QinQ、16 个 VLAN 流均只走 agg1 单成员（未执行） | `Blocked` | 环境能力核验与历史实测记录 |
| 观测：协议状态面 / DUTB：`show ldp session` | 在 60s 内轮询，回显包含 `11.11.1.1`、`OPERATIONAL` | 当前设备 AC 入口 VPLS 内层 VLAN 哈希不生效：静态/动态 LAG、单层/QinQ、16 个 VLAN 流均只走 agg1 单成员（未执行） | `Blocked` | 环境能力核验与历史实测记录 |
| 观测：协议状态面 / DUTB：`show ldp session` | 在 90s 内轮询，回显包含 `11.11.4.4`、`OPERATIONAL` | 当前设备 AC 入口 VPLS 内层 VLAN 哈希不生效：静态/动态 LAG、单层/QinQ、16 个 VLAN 流均只走 agg1 单成员（未执行） | `Blocked` | 环境能力核验与历史实测记录 |
| 观测：协议状态面 / DUTA：`show ldp vpls` | 在 60s 内轮询，回显包含 `Up ethernet` | 当前设备 AC 入口 VPLS 内层 VLAN 哈希不生效：静态/动态 LAG、单层/QinQ、16 个 VLAN 流均只走 agg1 单成员（未执行） | `Blocked` | 环境能力核验与历史实测记录 |
| 观测：协议状态面 / DUTC：`show ldp vpls` | 在 60s 内轮询，回显包含 `Up ethernet` | 当前设备 AC 入口 VPLS 内层 VLAN 哈希不生效：静态/动态 LAG、单层/QinQ、16 个 VLAN 流均只走 agg1 单成员（未执行） | `Blocked` | 环境能力核验与历史实测记录 |
| 观测：表项面 / DUTA、DUTB、DUTC：配置表项检查 | 4.1 中新增的配置对象已建立并写入设备运行配置/表项，无错误回显 | 当前设备 AC 入口 VPLS 内层 VLAN 哈希不生效：静态/动态 LAG、单层/QinQ、16 个 VLAN 流均只走 agg1 单成员（未执行） | `Blocked` | 环境能力核验与历史实测记录 |
| 观测：计数 / 告警面 / DUTA：告警与日志检查 | 设备无新增异常告警或错误日志 | 当前设备 AC 入口 VPLS 内层 VLAN 哈希不生效：静态/动态 LAG、单层/QinQ、16 个 VLAN 流均只走 agg1 单成员（未执行） | `Blocked` | 环境能力核验与历史实测记录 |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） | 当前设备 AC 入口 VPLS 内层 VLAN 哈希不生效：静态/动态 LAG、单层/QinQ、16 个 VLAN 流均只走 agg1 单成员（未执行） | `Blocked` | 环境能力核验与历史实测记录 |
| 观测：转发面 / DUTA：`show interface PortA`；`show interface PortC` | 清除统计后，DUTA 上 `show interface PortA` 与 `show interface PortC` 回显均可解析 `Transmitted 单播计数`；PortA 发送单播计数 > 100、PortC 发送单播计数 > 100、两端口合计 > 1000，且两端口较小计数 / 合计 >= 0.1（16 组 VLAN 流均参与哈希） | 当前设备 AC 入口 VPLS 内层 VLAN 哈希不生效：静态/动态 LAG、单层/QinQ、16 个 VLAN 流均只走 agg1 单成员（未执行） | `Blocked` | 环境能力核验与历史实测记录 |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
