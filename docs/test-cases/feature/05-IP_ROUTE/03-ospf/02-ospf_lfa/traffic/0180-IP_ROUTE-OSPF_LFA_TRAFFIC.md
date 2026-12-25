# 未开启 OSPF BFD 时删除对端 BGP BFD 不应触发 OSPF LFA 转发面切换

## 1. 基本信息

- 用例编号：`0180`
- 用例标题：未开启 OSPF BFD 时删除对端 BGP BFD 不应触发 OSPF LFA 转发面切换
- 所属特性 / 分组：`05-IP_ROUTE` / `03-ospf` / `02-ospf_lfa`
- 级别：P1
- 类型：流量

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default`；支持本用例所需端口与 BGP BFD 特性 |
| 软件版本 | 支持本用例特性的软件版本，且接受 4.1 中全部命令 |
| License | 无 |
| 端口数量 | 每台 DUT 至少 2 个三层接口 |
| 测试仪端口数量 | 2 个（StreamPort.A、StreamPort.B） |

## 2. 组网与拓扑

```text
                        +--------+                   +--------+
StreamPort.A <=> PortB--|  DUTA  |--PortA <=> PortA--|  DUTB  |
                        +---+----+                   +---+----+
                            |                            |
                          PortD                        PortB
                            |                            |
                          PortD                        PortB
                            |                            |
                        +---+----+                   +---+----+
                        |  DUTD  |--PortC <=> PortC--|  DUTC  |
                        +--------+                   +---+----+
                                                         |
                                                        PortA
                                                         |
                                                    StreamPort.B
```

| 设备 | 接口 | 对端设备 | 对端接口 |
| --- | --- | --- | --- |
| 测试仪 | StreamPort.A | DUTA | PortB |
| DUTA | PortA | DUTB | PortA |
| DUTB | PortB | DUTC | PortB |
| DUTC | PortC | DUTD | PortC |
| DUTD | PortD | DUTA | PortD |
| DUTC | PortA | 测试仪 | StreamPort.B |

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
no shutdown
ip address 10.0.12.1/24
ip ospf network point-to-point
bfd interval mintx 3 minrx 3 multiplier 3
exit
interface PortB
no switchport
no shutdown
ip address 198.51.100.1/24
exit
interface PortD
no switchport
no shutdown
ip address 10.0.41.2/24
ip ospf network point-to-point
ip ospf cost 10
exit
interface loopback0
ip address 1.1.1.1/32
no shutdown
exit
router bgp 65001 view test1
bgp router-id 1.1.1.1
neighbor 10.0.12.2 remote-as 65002
exit
router ospf
network 10.0.12.0/24 area 0
network 10.0.41.0/24 area 0
network 1.1.1.1/32 area 0
fast-reroute per-prefix enable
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
bfd interval mintx 3 minrx 3 multiplier 3
exit
interface PortB
no switchport
no shutdown
ip address 10.0.23.1/24
ip ospf network point-to-point
exit
interface loopback0
ip address 2.2.2.2/32
no shutdown
exit
router bgp 65002 view test1
bgp router-id 2.2.2.2
neighbor 10.0.12.1 remote-as 65001
exit
router ospf
network 10.0.12.0/24 area 0
network 10.0.23.0/24 area 0
network 2.2.2.2/32 area 0
fast-reroute per-prefix enable
exit
end
```

DUTC：

```text
configure terminal
interface PortA
no switchport
no shutdown
ip address 203.0.113.1/24
ip ospf network point-to-point
exit
interface PortB
no switchport
no shutdown
ip address 10.0.23.2/24
ip ospf network point-to-point
exit
interface PortC
no switchport
no shutdown
ip address 10.0.34.1/24
ip ospf network point-to-point
exit
interface loopback0
ip address 3.3.3.3/32
no shutdown
exit
arp 203.0.113.2 0002.0002.0002
router ospf
network 10.0.23.0/24 area 0
network 10.0.34.0/24 area 0
network 203.0.113.0/24 area 0
network 3.3.3.3/32 area 0
fast-reroute per-prefix enable
exit
end
```

DUTD：

```text
configure terminal
interface PortC
no switchport
no shutdown
ip address 10.0.34.2/24
ip ospf network point-to-point
exit
interface PortD
no switchport
no shutdown
ip address 10.0.41.1/24
ip ospf network point-to-point
ip ospf cost 10
exit
interface loopback0
ip address 4.4.4.4/32
no shutdown
exit
router ospf
network 10.0.34.0/24 area 0
network 10.0.41.0/24 area 0
network 4.4.4.4/32 area 0
fast-reroute per-prefix enable
exit
end
```

BGP BFD 触发前追加配置：

DUTA：

```text
configure terminal
router bgp 65001 view test1
neighbor 10.0.12.2 fall-over bfd
end
```

DUTB：

```text
configure terminal
router bgp 65002 view test1
neighbor 10.0.12.1 fall-over bfd
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 下发初始配置 | 按 4.1 在 DUTA、DUTB、DUTC、DUTD 下发配置 | 所有配置命令均被接受，无错误回显 |
| 基线 | 等待就绪并检查 | DUTA、DUTB、DUTC、DUTD：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |
| 基线 | 等待就绪并检查 | DUTA：`show ip bgp view test1 neighbors 10.0.12.2` | 在 90s 内轮询，回显包含 `BGP state = Established` |
| 基线 | 等待就绪并检查 | DUTA：`show ip route 203.0.113.2` | 在 90s 内轮询，回显包含 `10.0.12.2,`、`via`、`repair path: 10.0.41.1 via` |
| 基线 | 等待就绪并检查 | DUTA：`show ip ospf fast-reroute per-prefix` | 在 120s 内轮询，回显在 `203.0.113.0/24` 对应行后包含 `10.0.41.1` |
| 基线 | 建立 BGP BFD | DUTA、DUTB 按 4.1 追加配置，等待 `show bfd session detail` | BFD 会话 `Session State : Up`，`Bind Application : BGP`，DUTA 侧远端地址为 `10.0.12.2` |
| 基线 | 记录基线出口计数 | DUTA：`show interface PortA`、`show interface PortD` | 记录主路径出口 `PortA` 与备份路径出口 `PortD` 的 `Transmitted unicast` 计数 |
| 发送 | 发送基线流量 | StreamPort.A 按 4.3 参数发送 1000 个报文 | 报文按 4.3 参数发送并进入统计 |
| 观测 | 校验基线转发面 | StreamPort.B 抓包匹配与计数检查；DUTA 接口计数增量 | StreamPort.B 匹配报文数量大于 900 个；DUTA `PortA` 的 `Transmitted unicast` 增量大于 900，`PortD` 增量小于 100 |
| 触发 | 删除对端 BGP BFD | DUTB：`router bgp 65002 view test1；no neighbor 10.0.12.1 fall-over bfd；end` | 命令被接受 |
| 观测 | 等待 BGP BFD 会话消失 | DUTA：`show bfd session detail` | 在 15s 内轮询，回显包含 `Number of Sessions: 0` |
| 观测 | 检查控制面不变 | DUTA：`show ip ospf neighbor`、`show ip route 203.0.113.2`、`show ip ospf fast-reroute per-prefix` | OSPF 邻居仍为 `Full`；路由仍指向 `10.0.12.2`，repair path 仍为 `10.0.41.1`；LFA 明细仍包含 `203.0.113.0/24` 与 `10.0.41.1` |
| 发送 | 发送触发后流量 | StreamPort.A 按 4.3 参数再次发送 1000 个报文 | 报文按 4.3 参数发送并进入统计 |
| 观测 | 校验触发后转发面 | DUTA 接口计数增量 | DUTA `PortA` 的 `Transmitted unicast` 增量大于 900，`PortD` 增量小于 100 |
| 恢复 | 恢复初始转发路径 | 按第 5 章清理配置 | 清理命令均执行成功，无本用例残留配置 |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.3 流量参数

- 发送方式：测试仪
- 发送端口：StreamPort.A
- 接收端口：StreamPort.B
- 报文特征（含帧长）：发送报文：Ethernet 目的 MAC DUTA 路由 MAC，源 MAC 00:00:00:44:55:66，类型 0x0800；IPv4 198.51.100.2 → 203.0.113.2，协议 UDP；UDP 1234 → 5678。接收匹配报文：IPv4 198.51.100.2 → 203.0.113.2；帧长：显式指定字段之外按测试仪默认帧长封装
- 发送模式与速率：STEP 步进发送，共发送 1000 个报文
- 发送数量 / 时长：基线与触发后各发送 1000 个报文；基线接收匹配数量大于 900 个；主路径接口 `Transmitted unicast` 增量大于 900，备份路径接口增量小于 100

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | DUTA、DUTB、DUTC、DUTD：`show ip ospf neighbor` | 回显包含 `Full`；触发后 DUTA 邻居 `2.2.2.2`、`4.4.4.4` 仍为 `Full` |
| 协议状态面 | DUTA：`show ip bgp view test1 neighbors 10.0.12.2` | 基线回显包含 `BGP state = Established` |
| 协议状态面 | DUTA：`show bfd session detail` | BGP BFD 建立后包含 `Session State : Up`、`Remote Address: 10.0.12.2`、`Bind Application : BGP`；触发后包含 `Number of Sessions: 0` |
| 表项面 | DUTA：`show ip route 203.0.113.2` | 回显包含 `10.0.12.2,`、`via`、`repair path: 10.0.41.1 via` |
| 表项面 | DUTA：`show ip ospf fast-reroute per-prefix` | 回显包含 `203.0.113.0/24` 与 `10.0.41.1`，`Fast-reroute per-prefix` 为 `enabled` |
| 协议报文面 | StreamPort.B 抓包字段匹配 | 匹配报文 IPv4 198.51.100.2 → 203.0.113.2 |
| 转发面 | StreamPort.B 抓包计数统计 | 基线匹配报文数量大于 900 个 |
| 转发面 | DUTA：`show interface PortA`、`show interface PortD` 的 `Transmitted unicast` 计数增量 | 基线与触发后主路径 `PortA` 增量均大于 900，备份路径 `PortD` 增量均小于 100；触发后不得持续走 `PortD` |
| 恢复 / 资源面 | 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

DUTA：

```text
configure terminal
no router bgp 65001 view test1
no router ospf
interface PortA
no shutdown
no bfd interval
no ip ospf network
no ip address
switchport
exit
interface PortB
no shutdown
no ip address
switchport
exit
interface PortD
no shutdown
no ip ospf cost
no ip ospf network
no ip address
switchport
exit
no interface loopback0
end
```

DUTB：

```text
configure terminal
no router bgp 65002 view test1
no router ospf
interface PortA
no shutdown
no bfd interval
no ip ospf network
no ip address
switchport
exit
interface PortB
no shutdown
no ip ospf network
no ip address
switchport
exit
no interface loopback0
end
```

DUTC：

```text
configure terminal
no router ospf
interface PortA
no shutdown
no ip ospf network
no ip address
switchport
exit
interface PortB
no shutdown
no ip ospf network
no ip address
switchport
exit
interface PortC
no shutdown
no ip ospf network
no ip address
switchport
exit
no arp 203.0.113.2
no interface loopback0
end
```

DUTD：

```text
configure terminal
no router ospf
interface PortC
no shutdown
no ip ospf network
no ip address
switchport
exit
interface PortD
no shutdown
no ip ospf cost
no ip ospf network
no ip address
switchport
exit
no interface loopback0
end
```

清理后检查：

- 在 DUTA、DUTB、DUTC、DUTD 执行 `show running-config`，确认 4.1 中新增的配置对象均已删除，残留对象数 = 0。
- 在 DUTA、DUTB 执行 `show bfd session detail`，确认 `Number of Sessions: 0`。
- 清理命令返回成功，无 `% Invalid input`、`% Incomplete command` 等错误回显。

## 6. 执行与结果记录

- 结论：`Fail`（已知缺陷：最新镜像上删除对端 BGP BFD 后，OSPF 邻居和控制面路由保持不变，但流量持续切换到 LFA 备份路径）

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 步骤：基线 / 配置与收敛 | 所有配置成功；OSPF 邻居 Full；BGP Established；BGP BFD Up；目标路由主路径为 10.0.12.2，LFA 备份为 10.0.41.1 | OSPF 邻居 Full；BGP Established；BFD Up；路由与 LFA 表项符合预期 | Pass | 执行日志 |
| 步骤：基线 / 流量转发 | 主路径 PortA 增量大于 900，备份 PortD 增量小于 100 | 基线流量走主路径 | Pass | 执行日志 |
| 步骤：触发 / 删除对端 BGP BFD | DUTA 上 BGP BFD 会话消失，Number of Sessions 为 0 | DUTA BFD 会话数为 0 | Pass | 执行日志 |
| 步骤：观测 / 控制面不变 | OSPF 邻居 Full；路由与 LFA 表项不变 | OSPF 邻居 Full；主下一跳仍为 10.0.12.2；LFA 备份仍为 10.0.41.1 | Pass | 执行日志 |
| 步骤：观测 / 触发后转发面 | 主路径 PortA 增量大于 900，备份 PortD 增量小于 100 | PortA 仅增加 11 个控制报文，PortD 增加 1000 个报文，流量持续走备份路径 | Fail | 执行日志 |
| 观测：协议状态面 / BFD 与会话 | BGP BFD 消失且 OSPF 邻居 Full | BGP BFD 会话数为 0，OSPF 邻居 Full | Pass | 执行日志 |
| 观测：转发面 / 接口计数 | 触发后仍走主路径 | 触发后持续走备份路径 | Fail | 执行日志 |
| 观测：恢复 / 资源面 / 清理 | 清理无残留 | 清理完成 | Pass | 执行日志 |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
