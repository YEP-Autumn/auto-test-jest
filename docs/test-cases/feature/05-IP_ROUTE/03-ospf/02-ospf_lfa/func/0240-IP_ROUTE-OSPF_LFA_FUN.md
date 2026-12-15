# VRF 场景下 OSPF LFA 与 BFD 联动保护切换时 1 包/ms 流量丢包少于 50 个

## 1. 基本信息

- 用例编号：`0240`
- 用例标题：VRF 场景下 OSPF LFA 与 BFD 联动保护切换时 1 包/ms 流量丢包少于 50 个
- 所属特性 / 分组：`05-IP_ROUTE` / `03-ospf` / `02-ospf_lfa`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 支持 `ip vrf`、`router ospf id vrf name`、OSPF LFA 和 OSPF BFD；拓扑后端：能建立四设备环及测试仪接入链路；测试仪：支持 burst 发送与抓包计数 |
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
ip vrf vpn1
exit
interface PortA
no switchport
no shutdown
ip vrf forwarding vpn1
ip address 10.0.12.1/24
ip ospf network point-to-point
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface PortB
no switchport
no shutdown
ip vrf forwarding vpn1
ip address 198.51.100.1/24
exit
interface PortD
no switchport
no shutdown
ip vrf forwarding vpn1
ip address 10.0.41.2/24
ip ospf network point-to-point
ip ospf cost 10
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface loopback0
ip vrf forwarding vpn1
ip address 1.1.1.1/32
no shutdown
exit
router ospf 100 vrf vpn1
router-id 1.1.1.1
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
ip vrf vpn1
exit
interface PortA
no switchport
no shutdown
ip vrf forwarding vpn1
ip address 10.0.12.2/24
ip ospf network point-to-point
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface PortB
no switchport
no shutdown
ip vrf forwarding vpn1
ip address 10.0.23.1/24
ip ospf network point-to-point
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface loopback0
ip vrf forwarding vpn1
ip address 2.2.2.2/32
no shutdown
exit
router ospf 100 vrf vpn1
router-id 2.2.2.2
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
ip vrf vpn1
exit
interface PortA
no switchport
no shutdown
ip vrf forwarding vpn1
ip address 203.0.113.1/24
exit
interface PortB
no switchport
no shutdown
ip vrf forwarding vpn1
ip address 10.0.23.2/24
ip ospf network point-to-point
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface PortC
no switchport
no shutdown
ip vrf forwarding vpn1
ip address 10.0.34.1/24
ip ospf network point-to-point
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface loopback0
ip vrf forwarding vpn1
ip address 3.3.3.3/32
no shutdown
exit
arp vrf vpn1 203.0.113.2 0002.0002.0002
router ospf 100 vrf vpn1
router-id 3.3.3.3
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
ip vrf vpn1
exit
interface PortC
no switchport
no shutdown
ip vrf forwarding vpn1
ip address 10.0.34.2/24
ip ospf network point-to-point
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface PortD
no switchport
no shutdown
ip vrf forwarding vpn1
ip address 10.0.41.1/24
ip ospf network point-to-point
ip ospf cost 10
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface loopback0
ip vrf forwarding vpn1
ip address 4.4.4.4/32
no shutdown
exit
router ospf 100 vrf vpn1
router-id 4.4.4.4
network 10.0.34.0/24 area 0
network 10.0.41.0/24 area 0
network 4.4.4.4/32 area 0
fast-reroute per-prefix enable
exit
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 下发初始配置 | 按 4.1 在 DUTA、DUTB、DUTC、DUTD 下发配置 | 所有配置命令均被接受，无错误回显 |
| 基线 | 等待就绪并检查 | DUTA：`show ip ospf 100` | 回显包含 `Process bound to VRF vpn1` |
| 基线 | 等待就绪并检查 | DUTB：`show ip ospf 100` | 回显包含 `Process bound to VRF vpn1` |
| 基线 | 等待就绪并检查 | DUTC：`show ip ospf 100` | 回显包含 `Process bound to VRF vpn1` |
| 基线 | 等待就绪并检查 | DUTD：`show ip ospf 100` | 回显包含 `Process bound to VRF vpn1` |
| 基线 | 等待就绪并检查 | DUTA：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |
| 基线 | 等待就绪并检查 | DUTB：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |
| 基线 | 等待就绪并检查 | DUTC：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |
| 基线 | 等待就绪并检查 | DUTD：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |
| 基线 | 等待就绪并检查 | DUTA：`show bfd session detail` | 在 90s 内轮询，回显包含 `Session State : Up` |
| 基线 | 等待就绪并检查 | DUTB：`show bfd session detail` | 在 90s 内轮询，回显包含 `Session State : Up` |
| 基线 | 等待就绪并检查 | DUTC：`show bfd session detail` | 在 90s 内轮询，回显包含 `Session State : Up` |
| 基线 | 等待就绪并检查 | DUTD：`show bfd session detail` | 在 90s 内轮询，回显包含 `Session State : Up` |
| 基线 | 查询并校验 | DUTA：`show bfd session detail` | 回显包含 `vrf : vpn1` |
| 基线 | 查询并校验 | DUTB：`show bfd session detail` | 回显包含 `vrf : vpn1` |
| 基线 | 查询并校验 | DUTC：`show bfd session detail` | 回显包含 `vrf : vpn1` |
| 基线 | 查询并校验 | DUTD：`show bfd session detail` | 回显包含 `vrf : vpn1` |
| 基线 | 等待就绪并检查 | DUTA：`show ip route vrf vpn1 203.0.113.2` | 在 90s 内轮询，回显包含 `10.0.12.2,`、`via` |
| 基线 | 等待就绪并检查 | DUTA：`show ip ospf 100 fast-reroute per-prefix` | 在 120s 内轮询，回显包含 `203.0.113.0/24`、`10.0.41.1` |
| 基线 | 查询并校验 | DUTA：`show ip ospf 100 fast-reroute per-prefix` | 回显同时包含 `Fast-reroute per-prefix` 与 `enabled`，且 `Protected by LFA` 的取值为大于 0 的整数；`203.0.113.0/24`、`10.0.41.1` |
| 基线 | 查询并校验 | DUTA：`show ip route vrf vpn1 203.0.113.2` | 回显同时包含 `10.0.12.2,`、`via`；`repair path: 10.0.41.1 via` |
| 基线 | 等待就绪并检查 | DUTA：`ping vrf vpn1 3.3.3.3` | 在 60s 内轮询，回显包含 `0% packet loss` |
| 发送 | 开启抓包 | StreamPort.B 开始抓包 | 抓包会话启动并进入监听状态 |
| 发送 | 发送流量 | StreamPort.A 按 4.3 参数发送报文 | 报文按 4.3 参数发送并进入统计 |
| 等待 | 固定等待 | 等待 1s | 等待期间保持流量与设备状态，等待结束后继续观测 |
| 触发 | 下发触发/恢复配置 | DUTB：`interface PortA；shutdown` | 命令均被接受，设备进入下一观测状态 |
| 观测 | 等待就绪并检查 | DUTA：`show ip route vrf vpn1 203.0.113.2` | 在 90s 内轮询，回显包含 `10.0.41.1,`、`via` |
| 观测 | 等待就绪并检查 | DUTA：`ping vrf vpn1 3.3.3.3` | 在 60s 内轮询，回显包含 `0% packet loss` |
| 等待 | 固定等待 | 等待 12s | 等待期间保持流量与设备状态，等待结束后继续观测 |
| 观测 | 停止流量发送 | 停止 StreamPort.A 发送 | 发送停止，接收计数统计完成 |
| 观测 | 校验接收报文 | StreamPort.B 抓包匹配与计数检查 | 匹配报文数量 大于 4950 个，报文字段满足 4.4 协议报文面判据 |
| 恢复 | 下发触发/恢复配置 | DUTB：`interface PortA；no shutdown` | 命令均被接受，设备进入下一观测状态 |
| 观测 | 等待就绪并检查 | DUTA：`show ip route vrf vpn1 203.0.113.2` | 在 90s 内轮询，回显包含 `10.0.12.2,`、`via` |
| 观测 | 等待就绪并检查 | DUTA：`show ip ospf 100 fast-reroute per-prefix` | 在 120s 内轮询，回显包含 `203.0.113.0/24`、`10.0.41.1` |
| 观测 | 等待就绪并检查 | DUTA：`show ip route vrf vpn1 203.0.113.2` | 在 90s 内轮询，回显包含 `repair path: 10.0.41.1 via` |
| 观测 | 等待就绪并检查 | DUTA：`ping vrf vpn1 3.3.3.3` | 在 60s 内轮询，回显包含 `0% packet loss` |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.3 流量参数

- 发送方式：测试仪
- 发送端口：StreamPort.A
- 接收端口：StreamPort.B
- 报文特征（含帧长）：发送报文：Ethernet 目的 MAC DUTA 路由 MAC，源 MAC 00:00:00:44:55:66，类型 0x0800；IPv4 198.51.100.2 → 203.0.113.2，协议 UDP；UDP 1234 → 5678。接收匹配报文：IPv4 198.51.100.2 → 203.0.113.2；帧长：显式指定字段之外按测试仪默认帧长封装
- 发送模式与速率：BURST 突发发送，burst 数量 5000，每 burst 1 包，间隔 1ms，速率 5000 帧/s
- 发送数量 / 时长：BURST 共发送 5000 个 burst（每 burst 1 包）；接收匹配数量大于 4950 个；中途等待 1s；中途等待 12s

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | DUTA：`show ip ospf 100` | 回显包含 `Process bound to VRF vpn1` |
| 协议状态面 | DUTB：`show ip ospf 100` | 回显包含 `Process bound to VRF vpn1` |
| 协议状态面 | DUTC：`show ip ospf 100` | 回显包含 `Process bound to VRF vpn1` |
| 协议状态面 | DUTD：`show ip ospf 100` | 回显包含 `Process bound to VRF vpn1` |
| 协议状态面 | DUTA：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |
| 协议状态面 | DUTB：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |
| 协议状态面 | DUTC：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |
| 协议状态面 | DUTD：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |
| 协议状态面 | DUTA：`show bfd session detail` | 在 90s 内轮询，回显包含 `Session State : Up` |
| 协议状态面 | DUTB：`show bfd session detail` | 在 90s 内轮询，回显包含 `Session State : Up` |
| 协议状态面 | DUTC：`show bfd session detail` | 在 90s 内轮询，回显包含 `Session State : Up` |
| 协议状态面 | DUTD：`show bfd session detail` | 在 90s 内轮询，回显包含 `Session State : Up` |
| 协议状态面 | DUTA：`show bfd session detail` | 回显包含 `vrf : vpn1` |
| 协议状态面 | DUTB：`show bfd session detail` | 回显包含 `vrf : vpn1` |
| 协议状态面 | DUTC：`show bfd session detail` | 回显包含 `vrf : vpn1` |
| 协议状态面 | DUTD：`show bfd session detail` | 回显包含 `vrf : vpn1` |
| 表项面 | DUTA：`show ip route vrf vpn1 203.0.113.2` | 在 90s 内轮询，回显包含 `10.0.12.2,`、`via` |
| 协议状态面 | DUTA：`show ip ospf 100 fast-reroute per-prefix` | 在 120s 内轮询，回显包含 `203.0.113.0/24`、`10.0.41.1` |
| 协议状态面 | DUTA：`show ip ospf 100 fast-reroute per-prefix` | 回显同时包含 `Fast-reroute per-prefix` 与 `enabled`，且 `Protected by LFA` 的取值为大于 0 的整数；`203.0.113.0/24`、`10.0.41.1` |
| 表项面 | DUTA：`show ip route vrf vpn1 203.0.113.2` | 回显同时包含 `10.0.12.2,`、`via`；`repair path: 10.0.41.1 via` |
| 转发面 | DUTA：`ping vrf vpn1 3.3.3.3` | 在 60s 内轮询，回显包含 `0% packet loss` |
| 表项面 | DUTA：`show ip route vrf vpn1 203.0.113.2` | 在 90s 内轮询，回显包含 `10.0.41.1,`、`via` |
| 协议报文面 | StreamPort.B 抓包字段匹配 | 期望接收报文：IPv4 198.51.100.2 → 203.0.113.2 |
| 转发面 | StreamPort.B 抓包计数统计 | 匹配报文数量 大于 4950 个 |
| 表项面 | DUTA：`show ip route vrf vpn1 203.0.113.2` | 在 90s 内轮询，回显包含 `repair path: 10.0.41.1 via` |
| 恢复 / 资源面 | 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

DUTA：

```text
configure terminal
no router ospf 100
interface PortA
no shutdown
no ip ospf bfd
no bfd interval
no ip ospf network
no ip address
no ip vrf forwarding
switchport
exit
interface PortB
no shutdown
no ip address
no ip vrf forwarding
switchport
exit
interface PortD
no shutdown
no ip ospf cost
no ip ospf bfd
no bfd interval
no ip ospf network
no ip address
no ip vrf forwarding
switchport
exit
interface loopback0
no ip address
no ip vrf forwarding
no shutdown
exit
no interface loopback0
no ip vrf vpn1
end
```

DUTB：

```text
configure terminal
no router ospf 100
interface PortA
no shutdown
no ip ospf bfd
no bfd interval
no ip ospf network
no ip address
no ip vrf forwarding
switchport
exit
interface PortB
no shutdown
no ip ospf bfd
no bfd interval
no ip ospf network
no ip address
no ip vrf forwarding
switchport
exit
interface loopback0
no ip address
no ip vrf forwarding
no shutdown
exit
no interface loopback0
no ip vrf vpn1
end
```

DUTC：

```text
configure terminal
no router ospf 100
interface PortA
no shutdown
no ip address
no ip vrf forwarding
switchport
exit
interface PortB
no shutdown
no ip ospf bfd
no bfd interval
no ip ospf network
no ip address
no ip vrf forwarding
switchport
exit
interface PortC
no shutdown
no ip ospf bfd
no bfd interval
no ip ospf network
no ip address
no ip vrf forwarding
switchport
exit
interface loopback0
no ip address
no ip vrf forwarding
no shutdown
exit
no arp vrf vpn1 203.0.113.2
no interface loopback0
no ip vrf vpn1
end
```

DUTD：

```text
configure terminal
no router ospf 100
interface PortC
no shutdown
no ip ospf bfd
no bfd interval
no ip ospf network
no ip address
no ip vrf forwarding
switchport
exit
interface PortD
no shutdown
no ip ospf cost
no ip ospf bfd
no bfd interval
no ip ospf network
no ip address
no ip vrf forwarding
switchport
exit
interface loopback0
no ip address
no ip vrf forwarding
no shutdown
exit
no interface loopback0
no ip vrf vpn1
end
```

清理后检查：

- 在 DUTA、DUTB、DUTC、DUTD 执行 `show running-config`，确认 4.1 与 4.2 中新增的配置对象均已删除，残留对象数 = 0。
- 清理命令返回成功，无 `% Invalid input`、`% Incomplete command` 等错误回显。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 步骤：基线 / 下发初始配置 | 所有配置命令均被接受，无错误回显 |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 回显包含 `Process bound to VRF vpn1` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 回显包含 `Process bound to VRF vpn1` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 回显包含 `Process bound to VRF vpn1` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 回显包含 `Process bound to VRF vpn1` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `Full` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `Full` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `Full` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `Full` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `Session State : Up` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `Session State : Up` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `Session State : Up` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `Session State : Up` |  |  |  |
| 步骤：基线 / 查询并校验 | 回显包含 `vrf : vpn1` |  |  |  |
| 步骤：基线 / 查询并校验 | 回显包含 `vrf : vpn1` |  |  |  |
| 步骤：基线 / 查询并校验 | 回显包含 `vrf : vpn1` |  |  |  |
| 步骤：基线 / 查询并校验 | 回显包含 `vrf : vpn1` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `10.0.12.2,`、`via` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 120s 内轮询，回显包含 `203.0.113.0/24`、`10.0.41.1` |  |  |  |
| 步骤：基线 / 查询并校验 | 回显同时包含 `Fast-reroute per-prefix` 与 `enabled`，且 `Protected by LFA` 的取值为大于 0 的整数；`203.0.113.0/24`、`10.0.41.1` |  |  |  |
| 步骤：基线 / 查询并校验 | 回显同时包含 `10.0.12.2,`、`via`；`repair path: 10.0.41.1 via` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `0% packet loss` |  |  |  |
| 步骤：发送 / 开启抓包 | 抓包会话启动并进入监听状态 |  |  |  |
| 步骤：发送 / 发送流量 | 报文按 4.3 参数发送并进入统计 |  |  |  |
| 步骤：等待 / 固定等待 | 等待期间保持流量与设备状态，等待结束后继续观测 |  |  |  |
| 步骤：触发 / 下发触发/恢复配置 | 命令均被接受，设备进入下一观测状态 |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `10.0.41.1,`、`via` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `0% packet loss` |  |  |  |
| 步骤：等待 / 固定等待 | 等待期间保持流量与设备状态，等待结束后继续观测 |  |  |  |
| 步骤：观测 / 停止流量发送 | 发送停止，接收计数统计完成 |  |  |  |
| 步骤：观测 / 校验接收报文 | 匹配报文数量 大于 4950 个，报文字段满足 4.4 协议报文面判据 |  |  |  |
| 步骤：恢复 / 下发触发/恢复配置 | 命令均被接受，设备进入下一观测状态 |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `10.0.12.2,`、`via` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 120s 内轮询，回显包含 `203.0.113.0/24`、`10.0.41.1` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `repair path: 10.0.41.1 via` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `0% packet loss` |  |  |  |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 观测：协议状态面 / DUTA：`show ip ospf 100` | 回显包含 `Process bound to VRF vpn1` |  |  |  |
| 观测：协议状态面 / DUTB：`show ip ospf 100` | 回显包含 `Process bound to VRF vpn1` |  |  |  |
| 观测：协议状态面 / DUTC：`show ip ospf 100` | 回显包含 `Process bound to VRF vpn1` |  |  |  |
| 观测：协议状态面 / DUTD：`show ip ospf 100` | 回显包含 `Process bound to VRF vpn1` |  |  |  |
| 观测：协议状态面 / DUTA：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |  |  |  |
| 观测：协议状态面 / DUTB：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |  |  |  |
| 观测：协议状态面 / DUTC：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |  |  |  |
| 观测：协议状态面 / DUTD：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |  |  |  |
| 观测：协议状态面 / DUTA：`show bfd session detail` | 在 90s 内轮询，回显包含 `Session State : Up` |  |  |  |
| 观测：协议状态面 / DUTB：`show bfd session detail` | 在 90s 内轮询，回显包含 `Session State : Up` |  |  |  |
| 观测：协议状态面 / DUTC：`show bfd session detail` | 在 90s 内轮询，回显包含 `Session State : Up` |  |  |  |
| 观测：协议状态面 / DUTD：`show bfd session detail` | 在 90s 内轮询，回显包含 `Session State : Up` |  |  |  |
| 观测：协议状态面 / DUTA：`show bfd session detail` | 回显包含 `vrf : vpn1` |  |  |  |
| 观测：协议状态面 / DUTB：`show bfd session detail` | 回显包含 `vrf : vpn1` |  |  |  |
| 观测：协议状态面 / DUTC：`show bfd session detail` | 回显包含 `vrf : vpn1` |  |  |  |
| 观测：协议状态面 / DUTD：`show bfd session detail` | 回显包含 `vrf : vpn1` |  |  |  |
| 观测：表项面 / DUTA：`show ip route vrf vpn1 203.0.113.2` | 在 90s 内轮询，回显包含 `10.0.12.2,`、`via` |  |  |  |
| 观测：协议状态面 / DUTA：`show ip ospf 100 fast-reroute per-prefix` | 在 120s 内轮询，回显包含 `203.0.113.0/24`、`10.0.41.1` |  |  |  |
| 观测：协议状态面 / DUTA：`show ip ospf 100 fast-reroute per-prefix` | 回显同时包含 `Fast-reroute per-prefix` 与 `enabled`，且 `Protected by LFA` 的取值为大于 0 的整数；`203.0.113.0/24`、`10.0.41.1` |  |  |  |
| 观测：表项面 / DUTA：`show ip route vrf vpn1 203.0.113.2` | 回显同时包含 `10.0.12.2,`、`via`；`repair path: 10.0.41.1 via` |  |  |  |
| 观测：转发面 / DUTA：`ping vrf vpn1 3.3.3.3` | 在 60s 内轮询，回显包含 `0% packet loss` |  |  |  |
| 观测：表项面 / DUTA：`show ip route vrf vpn1 203.0.113.2` | 在 90s 内轮询，回显包含 `10.0.41.1,`、`via` |  |  |  |
| 观测：协议报文面 / StreamPort.B 抓包字段匹配 | 期望接收报文：IPv4 198.51.100.2 → 203.0.113.2 |  |  |  |
| 观测：转发面 / StreamPort.B 抓包计数统计 | 匹配报文数量 大于 4950 个 |  |  |  |
| 观测：表项面 / DUTA：`show ip route vrf vpn1 203.0.113.2` | 在 90s 内轮询，回显包含 `repair path: 10.0.41.1 via` |  |  |  |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
