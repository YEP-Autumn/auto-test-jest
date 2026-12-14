# OSPF 邻居与路由稳定后反复使能和删除 LFA，协议状态与转发路径保持正常

## 1. 基本信息

- 用例编号：`0260`
- 用例标题：OSPF 邻居与路由稳定后反复使能和删除 LFA，协议状态与转发路径保持正常
- 所属特性 / 分组：`05-IP_ROUTE` / `OSPF配置` / `OSPF LFA`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 支持 OSPF 逐前缀 LFA；拓扑后端：能建立两设备双链路 |
| 软件版本 | 接受本用例命令 |
| License | 无 |
| 端口数量 | 每台 DUT 至少 3 个三层接口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
                         +--------+                   +--------+
                         |        |--PortA <=> PortA--|        |
 StreamPort.A <=> PortD--|  DUTA  |                   |  DUTB  |--PortD <=> StreamPort.B
                         |        |--PortC <=> PortC--|        |
                         +--------+                   +--------+
```

| 链路 | 网段 | 端点地址 | 开销 |
| --- | --- | --- | --- |
| 逻辑端口 A ↔ DUTA PortD | 198.51.100.0/24 | A 侧 198.51.100.1 | 1 |
| A-B 主链路 | 10.0.12.0/24 | A=10.0.12.1，B=10.0.12.2 | 1 / 1 |
| A-B 备链路 | 10.0.21.0/24 | A=10.0.21.1，B=10.0.21.2 | 10 / 10 |
| DUTB PortD ↔ 逻辑端口 B | 203.0.113.0/24 | B 侧 203.0.113.1 | 1 |
| Loopback0 | 主机路由 | A=1.1.1.1/32，B=2.2.2.2/32 | 1 |

## 3. 预置条件

### 3.1 初始状态

- 初始状态：接口处于默认二层状态；OSPF 进程、Loopback、L3 地址、接口开销和 LFA 配置为空；拓扑后端已建立两设备双链路及两个测试仪接入链路

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
interface PortA
no switchport
no shutdown
ip address 10.0.12.1/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface PortC
no switchport
no shutdown
ip address 10.0.21.1/24
ip ospf network point-to-point
ip ospf cost 10
exit
interface PortD
no switchport
no shutdown
ip address 198.51.100.1/24
exit
interface loopback0
ip address 1.1.1.1/32
no shutdown
exit
router ospf
network 10.0.12.0/24 area 0
network 10.0.21.0/24 area 0
network 1.1.1.1/32 area 0
exit
end
```

DUTB：

```text
configure terminal
interface PortA
no switchport
no shutdown
ip address 10.0.12.2/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface PortC
no switchport
no shutdown
ip address 10.0.21.2/24
ip ospf network point-to-point
ip ospf cost 10
exit
interface PortD
no switchport
no shutdown
ip address 203.0.113.1/24
exit
interface loopback0
ip address 2.2.2.2/32
no shutdown
exit
router ospf
network 10.0.12.0/24 area 0
network 10.0.21.0/24 area 0
network 203.0.113.0/24 area 0
network 2.2.2.2/32 area 0
exit
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 邻居基线 | 邻居基线 | `show ip ospf neighbor` | DUTA、DUTB 邻居均为 `Full` |
| 主路径基线 | 主路径基线 | `show ip route 203.0.113.2` | 下一跳为 `10.0.12.2` |
| 连通性基线 | 连通性基线 | `ping 2.2.2.2`、`ping 1.1.1.1` | 双向均为 `0% packet loss` |
| LFA 基线 | LFA 基线 | `show running-config \ | include fast-reroute` |
| LFA 状态基线 | LFA 状态基线 | `show ip ospf fast-reroute per-prefix` | `Area 0.0.0.0` 下 `Fast-reroute per-prefix` 为 `disabled` |
| 使能 LFA | 使能 LFA | DUTA 进程视图执行 `fast-reroute per-prefix enable` | 配置写入；LFA 变为 `enabled` |
| 使能后检查 | 使能后检查 | `show ip route 203.0.113.2`、`show ip ospf neighbor`、`ping 2.2.2.2` | `repair path` 为 `10.0.21.2`；邻居 `Full`；主下一跳不变；ping 丢包率 0% |
| 删除 LFA | 删除 LFA | DUTA 进程视图执行 `no fast-reroute per-prefix enable` | 配置移除；LFA 变为 `disabled` |
| 删除后检查 | 删除后检查 | `show ip route 203.0.113.2`、`show ip ospf neighbor`、`ping 2.2.2.2` | 无 `repair path`；邻居 `Full`；主下一跳不变；ping 丢包率 0% |
| 重复变更 | 重复变更 | 按步骤 6 至 9 连续执行 3 轮 | 每轮结果一致，无配置残留和协议异常 |
| 恢复 | LFA 回到基线 | `no fast-reroute per-prefix enable` | `Fast-reroute per-prefix: disabled`，RIB 无 `repair path` |
| 恢复 | 邻居与转发复查 | `show ip ospf neighbor`、`ping 2.2.2.2`、`ping 1.1.1.1` | 邻居 `Full`，双向丢包率 0% |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |
| 观测 | 观测与判定 | 按 4.4 执行 | 见 4.4 判据 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | `show ip ospf neighbor` | DUTA、DUTB 邻居始终为 `Full` |
| LFA 状态面 | `show ip ospf fast-reroute per-prefix` | 使能后为 `enabled`，删除后为 `disabled` |
| 配置面 | `show running-config \ | include fast-reroute` |
| 表项面（RIB） | `show ip route 203.0.113.2` | 主下一跳始终为 `10.0.12.2`；使能时有 `repair path: 10.0.21.2`，删除后该字段消失 |
| 转发面 | `ping 2.2.2.2`、`ping 1.1.1.1` | 每轮变更后均为 `0% packet loss` |
| 恢复 / 资源面 | 3 轮变更后复查邻居、路由、LFA 状态 | 回到基线，无配置和表项残留 |

判定规则：

- 4.2 步骤 1 至 5 全部满足：邻居 `Full`，主下一跳为 `10.0.12.2`，双向 ping 丢包率为 0%，LFA 初始为 `disabled` 且无配置残留。
- 每轮使能后满足：running-config 存在 `fast-reroute per-prefix enable`，LFA 为 `enabled`，`203.0.113.0/24` 备份下一跳为 `10.0.21.2`，RIB `repair path` 为 `10.0.21.2`，邻居 `Full`，主下一跳不变，ping 丢包率为 0%。
- 每轮删除后满足：running-config 无 `fast-reroute per-prefix enable`，LFA 为 `disabled`，RIB 无 `repair path`，邻居 `Full`，主下一跳不变，ping 丢包率为 0%。

## 5. 清理

DUTA：

```text
configure terminal
no router ospf
interface PortA
no shutdown
no ip ospf cost
no ip ospf network
no ip address
switchport
exit
interface PortC
no shutdown
no ip ospf cost
no ip ospf network
no ip address
switchport
exit
interface PortD
no shutdown
no ip address
switchport
exit
no interface loopback0
end
```

DUTB 按相同接口和 Loopback 对称执行：

```text
configure terminal
no router ospf
interface PortA
no shutdown
no ip ospf cost
no ip ospf network
no ip address
switchport
exit
interface PortC
no shutdown
no ip ospf cost
no ip ospf network
no ip address
switchport
exit
interface PortD
no shutdown
no ip address
switchport
exit
no interface loopback0
end
```

清理后检查：

```text
show running-config | include router ospf
show running-config | include fast-reroute
show ip ospf processes-count
show ip ospf neighbor
```

- 现场保留：默认清理。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 协议状态面 | 见 4.4 判据 |  |  |  |
| LFA 状态面 | 见 4.4 判据 |  |  |  |
| 配置面 | 见 4.4 判据 |  |  |  |
| 表项面（RIB） | 见 4.4 判据 |  |  |  |
| 转发面 | 见 4.4 判据 |  |  |  |
| 恢复 / 资源面 | 见 4.4 判据 |  |  |  |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0260` |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
