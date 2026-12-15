# 测试MPLS VPWS AC出口支持agg接口对MPLS内层src mac进行负载均衡

## 1. 基本信息

- 用例编号：`0170`
- 用例标题：测试MPLS VPWS AC出口支持agg接口对MPLS内层src mac进行负载均衡
- 所属特性 / 分组：`19-MPLS` / `02-mpls_basic` / `07-mpls_load_balance`
- 级别：P1
- 类型：流量

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`mpls` |
| 软件版本 | 支持本用例特性的软件版本，且接受 4.1 中全部命令 |
| License | 支持MPLS 负载分担相关命令 |
| 端口数量 | DUTA 至少 3 个可配置接口（`PortA`、`PortC`、`PortD`），DUTB 至少 2 个接口（`PortA`、`PortB`），DUTC 至少 2 个接口（`PortB`、`PortD`） |
| 测试仪端口数量 | 2 个（StreamPort.A、StreamPort.B） |


能力缺口：当前拓扑 `three_devices_topo_links_type_5` 中 DUTA 的 `PortC` 未连线，`agg1` 仅有一个有效 AC 成员，无法验证两个 AC 成员之间的出口负载均衡；本用例结论记为 `Blocked`。待补充 `PortC` 连线或调整拓扑后复测。

## 2. 组网与拓扑

```text
                        +--------+                   +--------+
StreamPort.A <=> PortD--|  DUTA  |--PortA <=> PortA--|  DUTB  |--PortB--+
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
label-switching
ip address 11.11.9.1/24
enable-ldp
exit
interface PortC
switchport mode trunk
static-channel-group 1
exit
interface PortD
switchport mode trunk
static-channel-group 1
exit
interface agg1
mpls-l2-circuit t1 vlan 2
exit
interface loopback0
ip address 11.11.1.1/32
exit
mpls l2-circuit t1 200 11.11.4.4 raw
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
mpls inner macsa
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
mpls-l2-circuit t1 vlan 2
exit
interface loopback0
ip address 11.11.4.4/32
exit
mpls l2-circuit t1 200 11.11.1.1 raw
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
| 基线 | 等待就绪并检查 | DUTA：`show ldp mpls-l2-circuit` | 在 60s 内轮询，回显包含 `UP`、`Ethernet` |
| 基线 | 等待就绪并检查 | DUTC：`show ldp mpls-l2-circuit` | 在 60s 内轮询，回显包含 `UP`、`Ethernet` |
| 发送 | 发送流量 | StreamPort.B 按 4.3 参数发送报文 | 报文按 4.3 参数发送并进入统计 |
| 观测 | 校验接口发送计数 | DUTA：`show interface PortC`；`show interface PortD` | 清除统计后，DUTA 上 `show interface PortC` 与 `show interface PortD` 回显均可解析 `Transmitted 单播计数`；PortC 发送单播计数 > 500、PortD 发送单播计数 > 500、两端口合计 > 1000，且两端口较小计数 / 合计 >= 0.1 |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.3 流量参数

- 发送方式：测试仪
- 发送端口：StreamPort.B
- 接收端口：无
- 报文特征（含帧长）：Ethernet 目的 MAC 00:00:01:00:00:ee，源 MAC 00:00:00:00:00:66，类型 0x8100；VLAN 2，内层类型 0x0800；IPv4 1.1.1.1 → 2.2.2.2；帧长：显式指定字段之外按测试仪默认帧长封装
- 发送模式与速率：STEP 步进发送，发送数量 1200 包；字段修改：EthernetII_MAC_SRC 起始值 00:00:0e:00:00:ee，Increment 步长 1，变化 1200 次
- 发送数量 / 时长：STEP 发送 1200 包

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | DUTB：`show ldp session` | 在 60s 内轮询，回显包含 `11.11.1.1`、`OPERATIONAL` |
| 协议状态面 | DUTB：`show ldp session` | 在 90s 内轮询，回显包含 `11.11.4.4`、`OPERATIONAL` |
| 协议状态面 | DUTA：`show ldp mpls-l2-circuit` | 在 60s 内轮询，回显包含 `UP`、`Ethernet` |
| 协议状态面 | DUTC：`show ldp mpls-l2-circuit` | 在 60s 内轮询，回显包含 `UP`、`Ethernet` |
| 表项面 | DUTA、DUTB、DUTC：配置表项检查 | 4.1 中新增的配置对象已建立并写入设备运行配置/表项，无错误回显 |
| 计数 / 告警面 | DUTA：告警与日志检查 | 设备无新增异常告警或错误日志 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |
| 转发面 | DUTA：`show interface PortC`；`show interface PortD` | 清除统计后，DUTA 上 `show interface PortC` 与 `show interface PortD` 回显均可解析 `Transmitted 单播计数`；PortC 发送单播计数 > 500、PortD 发送单播计数 > 500、两端口合计 > 1000，且两端口较小计数 / 合计 >= 0.1 |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

DUTA：

```text
configure terminal
interface PortA
disable-ldp
switchport
exit
interface PortC
no static-channel-group
switchport mode access
exit
interface PortD
no static-channel-group
switchport mode access
exit
no interface loopback 0
no mpls l2-circuit t1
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
no mpls-l2-circuit t1 vlan 2
switchport mode access
exit
no interface loopback 0
no mpls l2-circuit t1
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
| 步骤：基线 / 清除历史统计（建立计数基线） | 命令执行成功，接口历史发送计数清零，后续以清零后的计数作为负载分担判定基线 | 当前拓扑 three_devices_topo_links_type_5 中 DUTA PortC 未连线，agg1 仅一个有效成员，无法形成两成员 AC 出口负载均衡（未执行） | `Blocked` | 拓扑连线核验记录 |
| 步骤：基线 / 下发初始配置 | 所有配置命令均被接受，无错误回显 | 当前拓扑 three_devices_topo_links_type_5 中 DUTA PortC 未连线，agg1 仅一个有效成员，无法形成两成员 AC 出口负载均衡（未执行） | `Blocked` | 拓扑连线核验记录 |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `11.11.1.1`、`OPERATIONAL` | 当前拓扑 three_devices_topo_links_type_5 中 DUTA PortC 未连线，agg1 仅一个有效成员，无法形成两成员 AC 出口负载均衡（未执行） | `Blocked` | 拓扑连线核验记录 |
| 步骤：基线 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `11.11.4.4`、`OPERATIONAL` | 当前拓扑 three_devices_topo_links_type_5 中 DUTA PortC 未连线，agg1 仅一个有效成员，无法形成两成员 AC 出口负载均衡（未执行） | `Blocked` | 拓扑连线核验记录 |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `UP`、`Ethernet` | 当前拓扑 three_devices_topo_links_type_5 中 DUTA PortC 未连线，agg1 仅一个有效成员，无法形成两成员 AC 出口负载均衡（未执行） | `Blocked` | 拓扑连线核验记录 |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `UP`、`Ethernet` | 当前拓扑 three_devices_topo_links_type_5 中 DUTA PortC 未连线，agg1 仅一个有效成员，无法形成两成员 AC 出口负载均衡（未执行） | `Blocked` | 拓扑连线核验记录 |
| 步骤：发送 / 发送流量 | 报文按 4.3 参数发送并进入统计 | 当前拓扑 three_devices_topo_links_type_5 中 DUTA PortC 未连线，agg1 仅一个有效成员，无法形成两成员 AC 出口负载均衡（未执行） | `Blocked` | 拓扑连线核验记录 |
| 步骤：观测 / 校验接口发送计数 | 清除统计后，DUTA 上 `show interface PortC` 与 `show interface PortD` 回显均可解析 `Transmitted 单播计数`；PortC 发送单播计数 > 500、PortD 发送单播计数 > 500、两端口合计 > 1000，且两端口较小计数 / 合计 >= 0.1 | 当前拓扑 three_devices_topo_links_type_5 中 DUTA PortC 未连线，agg1 仅一个有效成员，无法形成两成员 AC 出口负载均衡（未执行） | `Blocked` | 拓扑连线核验记录 |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留配置 | 当前拓扑 three_devices_topo_links_type_5 中 DUTA PortC 未连线，agg1 仅一个有效成员，无法形成两成员 AC 出口负载均衡（未执行） | `Blocked` | 拓扑连线核验记录 |
| 观测：协议状态面 / DUTB：`show ldp session` | 在 60s 内轮询，回显包含 `11.11.1.1`、`OPERATIONAL` | 当前拓扑 three_devices_topo_links_type_5 中 DUTA PortC 未连线，agg1 仅一个有效成员，无法形成两成员 AC 出口负载均衡（未执行） | `Blocked` | 拓扑连线核验记录 |
| 观测：协议状态面 / DUTB：`show ldp session` | 在 90s 内轮询，回显包含 `11.11.4.4`、`OPERATIONAL` | 当前拓扑 three_devices_topo_links_type_5 中 DUTA PortC 未连线，agg1 仅一个有效成员，无法形成两成员 AC 出口负载均衡（未执行） | `Blocked` | 拓扑连线核验记录 |
| 观测：协议状态面 / DUTA：`show ldp mpls-l2-circuit` | 在 60s 内轮询，回显包含 `UP`、`Ethernet` | 当前拓扑 three_devices_topo_links_type_5 中 DUTA PortC 未连线，agg1 仅一个有效成员，无法形成两成员 AC 出口负载均衡（未执行） | `Blocked` | 拓扑连线核验记录 |
| 观测：协议状态面 / DUTC：`show ldp mpls-l2-circuit` | 在 60s 内轮询，回显包含 `UP`、`Ethernet` | 当前拓扑 three_devices_topo_links_type_5 中 DUTA PortC 未连线，agg1 仅一个有效成员，无法形成两成员 AC 出口负载均衡（未执行） | `Blocked` | 拓扑连线核验记录 |
| 观测：表项面 / DUTA、DUTB、DUTC：配置表项检查 | 4.1 中新增的配置对象已建立并写入设备运行配置/表项，无错误回显 | 当前拓扑 three_devices_topo_links_type_5 中 DUTA PortC 未连线，agg1 仅一个有效成员，无法形成两成员 AC 出口负载均衡（未执行） | `Blocked` | 拓扑连线核验记录 |
| 观测：计数 / 告警面 / DUTA：告警与日志检查 | 设备无新增异常告警或错误日志 | 当前拓扑 three_devices_topo_links_type_5 中 DUTA PortC 未连线，agg1 仅一个有效成员，无法形成两成员 AC 出口负载均衡（未执行） | `Blocked` | 拓扑连线核验记录 |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） | 当前拓扑 three_devices_topo_links_type_5 中 DUTA PortC 未连线，agg1 仅一个有效成员，无法形成两成员 AC 出口负载均衡（未执行） | `Blocked` | 拓扑连线核验记录 |
| 观测：转发面 / DUTA：`show interface PortC`；`show interface PortD` | 清除统计后，DUTA 上 `show interface PortC` 与 `show interface PortD` 回显均可解析 `Transmitted 单播计数`；PortC 发送单播计数 > 500、PortD 发送单播计数 > 500、两端口合计 > 1000，且两端口较小计数 / 合计 >= 0.1 | 当前拓扑 three_devices_topo_links_type_5 中 DUTA PortC 未连线，agg1 仅一个有效成员，无法形成两成员 AC 出口负载均衡（未执行） | `Blocked` | 拓扑连线核验记录 |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
