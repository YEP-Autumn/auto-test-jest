# BGP 路由递归到 OSPF LFA 受保护前缀时 1 包/ms 流量测量

## 1. 基本信息

- 用例编号：`0160`
- 用例标题：BGP 路由递归到 OSPF LFA 受保护前缀时 1 包/ms 流量测量
- 所属特性 / 分组：`05-IP_ROUTE` / `03-ospf` / `02-ospf_lfa`
- 级别：P1
- 类型：流量

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default`；支持本用例所需端口与特性 |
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

子用例 0270.1（BGP 路由递归到 OSPF LFA 受保护前缀时 1 包/ms 流量测量）：

DUTA：

```text
configure terminal
interface PortA
no switchport
no shutdown
ip address 10.0.12.1/24
ip ospf network point-to-point
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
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
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface loopback0
ip address 1.1.1.1/32
no shutdown
exit
router ospf
network 10.0.12.0/24 area 0
network 10.0.41.0/24 area 0
network 1.1.1.1/32 area 0
fast-reroute per-prefix enable
exit
router bgp 65002
bgp router-id 1.1.1.1
bgp scan-time 5
neighbor 3.3.3.3 remote-as 65002
neighbor 3.3.3.3 update-source loopback0
address-family ipv4
no synchronization
neighbor 3.3.3.3 activate
exit-address-family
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
ip ospf bfd
exit
interface PortB
no switchport
no shutdown
ip address 10.0.23.1/24
ip ospf network point-to-point
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface loopback0
ip address 2.2.2.2/32
no shutdown
exit
router ospf
network 10.0.12.0/24 area 0
network 10.0.23.0/24 area 0
network 2.2.2.2/32 area 0
fast-reroute per-prefix enable
exit
router bgp 65002
bgp router-id 2.2.2.2
bgp scan-time 5
neighbor 3.3.3.3 remote-as 65002
neighbor 3.3.3.3 update-source loopback0
address-family ipv4
no synchronization
neighbor 3.3.3.3 activate
exit-address-family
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
exit
interface PortB
no switchport
no shutdown
ip address 10.0.23.2/24
ip ospf network point-to-point
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface PortC
no switchport
no shutdown
ip address 10.0.34.1/24
ip ospf network point-to-point
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface loopback0
ip address 3.3.3.3/32
no shutdown
exit
arp 203.0.113.2 0002.0002.0002
route-map NH_A permit 10
set ip next-hop 10.0.23.2
exit
route-map NH_B permit 10
set ip next-hop 10.0.23.2
exit
route-map NH_D permit 10
set ip next-hop 10.0.34.1
exit
router ospf
network 10.0.23.0/24 area 0
network 10.0.34.0/24 area 0
network 3.3.3.3/32 area 0
fast-reroute per-prefix enable
exit
router bgp 65002
bgp router-id 3.3.3.3
bgp scan-time 5
neighbor 1.1.1.1 remote-as 65002
neighbor 1.1.1.1 update-source loopback0
neighbor 2.2.2.2 remote-as 65002
neighbor 2.2.2.2 update-source loopback0
neighbor 4.4.4.4 remote-as 65002
neighbor 4.4.4.4 update-source loopback0
address-family ipv4
no synchronization
network 203.0.113.0 mask 255.255.255.0
neighbor 1.1.1.1 activate
neighbor 1.1.1.1 route-map NH_A out
neighbor 2.2.2.2 activate
neighbor 2.2.2.2 route-map NH_B out
neighbor 4.4.4.4 activate
neighbor 4.4.4.4 route-map NH_D out
exit-address-family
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
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface PortD
no switchport
no shutdown
ip address 10.0.41.1/24
ip ospf network point-to-point
ip ospf cost 10
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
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
router bgp 65002
bgp router-id 4.4.4.4
bgp scan-time 5
neighbor 3.3.3.3 remote-as 65002
neighbor 3.3.3.3 update-source loopback0
address-family ipv4
no synchronization
neighbor 3.3.3.3 activate
exit-address-family
exit
end
```

子用例 0270.2（BGP 路由递归到 OSPF LFA 受保护前缀时 1 包/ms 流量丢包少于 50 个（已知缺陷））：

本用例不修改设备初始配置。

子用例 0270.2 不单独下发配置，复用子用例 0270.1 的拓扑与配置，仅对流量测量结果执行丢包阈值判定。

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 子用例 0270.1：下发初始配置 | 按 4.1 在 DUTA、DUTB、DUTC、DUTD 下发配置 | 所有配置命令均被接受，无错误回显 |
| 基线 | 子用例 0270.1：等待就绪并检查 | DUTA：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |
| 基线 | 子用例 0270.1：等待就绪并检查 | DUTB：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |
| 基线 | 子用例 0270.1：等待就绪并检查 | DUTC：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |
| 基线 | 子用例 0270.1：等待就绪并检查 | DUTD：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |
| 基线 | 子用例 0270.1：等待就绪并检查 | DUTA：`show bfd session detail` | 在 90s 内轮询，回显包含 `Session State : Up` |
| 基线 | 子用例 0270.1：等待就绪并检查 | DUTB：`show bfd session detail` | 在 90s 内轮询，回显包含 `Session State : Up` |
| 基线 | 子用例 0270.1：等待就绪并检查 | DUTC：`show bfd session detail` | 在 90s 内轮询，回显包含 `Session State : Up` |
| 基线 | 子用例 0270.1：等待就绪并检查 | DUTD：`show bfd session detail` | 在 90s 内轮询，回显包含 `Session State : Up` |
| 触发 | 子用例 0270.1：下发触发/恢复配置 | DUTA：`clear ip bgp *` | 命令均被接受，设备进入下一观测状态 |
| 触发 | 子用例 0270.1：下发触发/恢复配置 | DUTB：`clear ip bgp *` | 命令均被接受，设备进入下一观测状态 |
| 触发 | 子用例 0270.1：下发触发/恢复配置 | DUTC：`clear ip bgp *` | 命令均被接受，设备进入下一观测状态 |
| 触发 | 子用例 0270.1：下发触发/恢复配置 | DUTD：`clear ip bgp *` | 命令均被接受，设备进入下一观测状态 |
| 观测 | 子用例 0270.1：等待就绪并检查 | DUTA：`show ip bgp neighbors 3.3.3.3` | 在 120s 内轮询，回显包含 `BGP state = Established` |
| 观测 | 子用例 0270.1：等待就绪并检查 | DUTC：`show ip bgp neighbors 1.1.1.1` | 在 120s 内轮询，回显包含 `BGP state = Established` |
| 观测 | 子用例 0270.1：等待就绪并检查 | DUTA：`show ip bgp 203.0.113.0/24` | 在 120s 内轮询，回显包含 `203.0.113.0/24`、`10.0.23.2` |
| 观测 | 子用例 0270.1：等待就绪并检查 | DUTB：`show ip bgp 203.0.113.0/24` | 在 120s 内轮询，回显包含 `203.0.113.0/24`、`10.0.23.2` |
| 观测 | 子用例 0270.1：等待就绪并检查 | DUTD：`show ip bgp 203.0.113.0/24` | 在 120s 内轮询，回显包含 `203.0.113.0/24`、`10.0.34.1` |
| 观测 | 子用例 0270.1：等待就绪并检查 | DUTB：`show ip route 203.0.113.2` | 在 90s 内轮询，回显包含 `203.0.113.0/24` |
| 观测 | 子用例 0270.1：等待就绪并检查 | DUTD：`show ip route 203.0.113.2` | 在 90s 内轮询，回显包含 `203.0.113.0/24` |
| 观测 | 子用例 0270.1：等待就绪并检查 | DUTA：`show ip route 203.0.113.2` | 在 90s 内轮询，回显包含 `203.0.113.0/24` |
| 观测 | 子用例 0270.1：等待就绪并检查 | DUTA：`show ip route 10.0.23.2` | 在 90s 内轮询，回显包含 `10.0.12.2,`、`via` |
| 观测 | 子用例 0270.1：等待就绪并检查 | DUTA：`show ip ospf fast-reroute per-prefix` | 在 120s 内轮询，回显包含 `10.0.23.0/24`、`10.0.41.1` |
| 等待 | 子用例 0270.1：固定等待 | 等待 6s | 等待期间保持流量与设备状态，等待结束后继续观测 |
| 发送 | 子用例 0270.1：开启抓包（预热） | StreamPort.B 开始抓包 | 抓包会话启动并进入监听状态 |
| 发送 | 子用例 0270.1：发送预热流量 | StreamPort.A 按 4.3 参数发送 BURST 100 包 | 报文按 4.3 参数发送并进入统计 |
| 等待 | 子用例 0270.1：固定等待 | 等待 3s | 等待期间保持流量与设备状态，等待结束后继续观测 |
| 观测 | 子用例 0270.1：停止流量发送 | 停止 StreamPort.A 发送 | 发送停止，接收计数统计完成 |
| 观测 | 子用例 0270.1：校验接收报文（预热） | StreamPort.B 抓包匹配与计数检查 | 匹配报文数量 大于 90 个，报文字段满足 4.4 协议报文面判据 |
| 发送 | 子用例 0270.1：开启抓包（正式测量） | StreamPort.B 开始抓包 | 抓包会话启动并进入监听状态 |
| 发送 | 子用例 0270.1：发送流量（正式测量） | StreamPort.A 按 4.3 参数发送 BURST 5000 包 | 报文按 4.3 参数连续发送并进入统计 |
| 等待 | 子用例 0270.1：固定等待 | 等待 1s | 等待期间保持流量与设备状态，等待结束后继续观测 |
| 触发 | 子用例 0270.1：下发触发/恢复配置 | DUTA：`interface PortA；shutdown` | 命令均被接受，设备进入下一观测状态 |
| 观测 | 子用例 0270.1：等待就绪并检查 | DUTA：`show ip route 203.0.113.2` | 在 30s 内轮询，回显包含 `203.0.113.0/24` |
| 观测 | 子用例 0270.1：等待就绪并检查 | DUTA：`show ip route 10.0.23.2` | 在 90s 内轮询，回显包含 `10.0.41.1,`、`via` |
| 观测 | 子用例 0270.1：等待就绪并检查 | DUTA：`show ip bgp neighbors 3.3.3.3` | 在 30s 内轮询，回显包含 `BGP state = Established` |
| 观测 | 子用例 0270.1：等待就绪并检查 | DUTA：`show ip bgp 203.0.113.0/24` | 在 30s 内轮询，回显包含 `203.0.113.0/24`、`10.0.23.2` |
| 观测 | 子用例 0270.1：等待就绪并检查 | DUTA：`ping 3.3.3.3` | 在 60s 内轮询，回显包含 `0% packet loss` |
| 等待 | 子用例 0270.1：固定等待 | 等待 12s | 等待期间保持流量与设备状态，等待结束后继续观测 |
| 观测 | 子用例 0270.1：校验接收报文 | StreamPort.B 抓包匹配与计数检查 | 匹配报文数量 大于 0 个，报文字段满足 4.4 协议报文面判据 |
| 恢复 | 子用例 0270.1：下发触发/恢复配置 | DUTA：`interface PortA；no shutdown` | 命令均被接受，设备进入下一观测状态 |
| 清理 | 子用例 0270.1：清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |
| 观测 | 子用例 0270.2：判定正式测量丢包阈值 | StreamPort.B 正式测量抓包匹配计数 | 接收匹配报文数量 > 4950 个（5000 包中丢包少于 50 个）；已知缺陷：当前固件下未满足该阈值，按已知缺陷跟踪 |

### 4.3 流量参数

- 发送方式：测试仪
- 发送端口：StreamPort.A
- 接收端口：StreamPort.B
- 报文特征（含帧长）：发送报文：Ethernet 目的 MAC DUTA 路由 MAC，源 MAC 00:00:00:44:55:66，类型 0x0800；IPv4 198.51.100.2 → 203.0.113.2，协议 UDP；UDP 1234 → 5678。接收匹配报文：IPv4 198.51.100.2 → 203.0.113.2；帧长：显式指定字段之外按测试仪默认帧长封装
- 发送模式与速率：预热 BURST 突发发送，burst 数量 100，每 burst 1 包，间隔 1ms，速率 5000 帧/s；正式测量 BURST 突发发送，burst 数量 5000，每 burst 1 包，间隔 1ms，速率 5000 帧/s
- 发送数量 / 时长：预热 BURST 共发送 100 个 burst（每 burst 1 包，约 100ms）；正式测量 BURST 共发送 5000 个 burst（每 burst 1 包，1 包/ms，约 5s）；预热接收匹配数量大于 90 个；正式测量阶段抓包匹配数量大于 0 个；过程中依次等待 6s、3s、1s、12s

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | 子用例 0270.1：DUTA：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |
| 协议状态面 | 子用例 0270.1：DUTB：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |
| 协议状态面 | 子用例 0270.1：DUTC：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |
| 协议状态面 | 子用例 0270.1：DUTD：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |
| 协议状态面 | 子用例 0270.1：DUTA：`show bfd session detail` | 在 90s 内轮询，回显包含 `Session State : Up` |
| 协议状态面 | 子用例 0270.1：DUTB：`show bfd session detail` | 在 90s 内轮询，回显包含 `Session State : Up` |
| 协议状态面 | 子用例 0270.1：DUTC：`show bfd session detail` | 在 90s 内轮询，回显包含 `Session State : Up` |
| 协议状态面 | 子用例 0270.1：DUTD：`show bfd session detail` | 在 90s 内轮询，回显包含 `Session State : Up` |
| 协议状态面 | 子用例 0270.1：DUTA：`show ip bgp neighbors 3.3.3.3` | 在 120s 内轮询，回显包含 `BGP state = Established` |
| 协议状态面 | 子用例 0270.1：DUTC：`show ip bgp neighbors 1.1.1.1` | 在 120s 内轮询，回显包含 `BGP state = Established` |
| 协议状态面 | 子用例 0270.1：DUTA：`show ip bgp 203.0.113.0/24` | 在 120s 内轮询，回显包含 `203.0.113.0/24`、`10.0.23.2` |
| 协议状态面 | 子用例 0270.1：DUTB：`show ip bgp 203.0.113.0/24` | 在 120s 内轮询，回显包含 `203.0.113.0/24`、`10.0.23.2` |
| 协议状态面 | 子用例 0270.1：DUTD：`show ip bgp 203.0.113.0/24` | 在 120s 内轮询，回显包含 `203.0.113.0/24`、`10.0.34.1` |
| 表项面 | 子用例 0270.1：DUTB：`show ip route 203.0.113.2` | 在 90s 内轮询，回显包含 `203.0.113.0/24` |
| 表项面 | 子用例 0270.1：DUTD：`show ip route 203.0.113.2` | 在 90s 内轮询，回显包含 `203.0.113.0/24` |
| 表项面 | 子用例 0270.1：DUTA：`show ip route 203.0.113.2` | 在 90s 内轮询，回显包含 `203.0.113.0/24` |
| 表项面 | 子用例 0270.1：DUTA：`show ip route 10.0.23.2` | 在 90s 内轮询，回显包含 `10.0.12.2,`、`via` |
| 协议状态面 | 子用例 0270.1：DUTA：`show ip ospf fast-reroute per-prefix` | 在 120s 内轮询，回显包含 `10.0.23.0/24`、`10.0.41.1` |
| 协议报文面 | 子用例 0270.1：StreamPort.B 抓包字段匹配 | 期望接收报文：IPv4 198.51.100.2 → 203.0.113.2 |
| 转发面 | 子用例 0270.1：StreamPort.B 预热抓包计数统计 | 匹配报文数量 > 90 个 |
| 表项面 | 子用例 0270.1：DUTA：`show ip route 203.0.113.2` | 在 30s 内轮询，回显包含 `203.0.113.0/24` |
| 表项面 | 子用例 0270.1：DUTA：`show ip route 10.0.23.2` | 在 90s 内轮询，回显包含 `10.0.41.1,`、`via` |
| 协议状态面 | 子用例 0270.1：DUTA：`show ip bgp neighbors 3.3.3.3` | 在 30s 内轮询，回显包含 `BGP state = Established` |
| 协议状态面 | 子用例 0270.1：DUTA：`show ip bgp 203.0.113.0/24` | 在 30s 内轮询，回显包含 `203.0.113.0/24`、`10.0.23.2` |
| 转发面 | 子用例 0270.1：DUTA：`ping 3.3.3.3` | 在 60s 内轮询，回显包含 `0% packet loss` |
| 转发面 | 子用例 0270.1：StreamPort.B 正式测量抓包计数统计 | 匹配报文数量 > 0 个 |
| 恢复 / 资源面 | 子用例 0270.1：第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |
| 转发面 | 子用例 0270.2：StreamPort.B 正式测量抓包计数统计 | 接收匹配报文数量 > 4950 个（5000 包中丢包少于 50 个）；已知缺陷：当前固件下倒换丢包超过 50 个，按已知缺陷跟踪 |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。
- 子用例说明：0270.1 负责环境建立、故障注入、回切与流量测量；0270.2 对测量结果执行丢包阈值断言（接收匹配数大于 4950）。已知缺陷：当前固件下 BGP 路由递归到 OSPF LFA 受保护前缀时倒换丢包超过 50 个，子用例 0270.2 作为已知缺陷跟踪；缺陷修复后应满足丢包少于 50 个。

## 5. 清理

子用例 0270.1（BGP 路由递归到 OSPF LFA 受保护前缀时 1 包/ms 流量测量）：

DUTA：

```text
configure terminal
no router bgp 65002
no router ospf
interface PortA
no shutdown
no ip ospf bfd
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
no ip ospf bfd
no bfd interval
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
no router bgp 65002
no router ospf
interface PortA
no shutdown
no ip ospf bfd
no bfd interval
no ip ospf network
no ip address
switchport
exit
interface PortB
no shutdown
no ip ospf bfd
no bfd interval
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
no router bgp 65002
no route-map NH_A
no route-map NH_B
no route-map NH_D
no router ospf
interface PortA
no shutdown
no ip address
switchport
exit
interface PortB
no shutdown
no ip ospf bfd
no bfd interval
no ip ospf network
no ip address
switchport
exit
interface PortC
no shutdown
no ip ospf bfd
no bfd interval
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
no router bgp 65002
no router ospf
interface PortC
no shutdown
no ip ospf bfd
no bfd interval
no ip ospf network
no ip address
switchport
exit
interface PortD
no shutdown
no ip ospf cost
no ip ospf bfd
no bfd interval
no ip ospf network
no ip address
switchport
exit
no interface loopback0
end
```

清理后检查：

- 在 DUTA、DUTB、DUTC、DUTD 执行 `show running-config`，确认 4.1 与 4.2 中新增的配置对象均已删除，残留对象数 = 0。
- 清理命令返回成功，无 `% Invalid input`、`% Incomplete command` 等错误回显。

子用例 0270.2（BGP 路由递归到 OSPF LFA 受保护前缀时 1 包/ms 流量丢包少于 50 个（已知缺陷））：

子用例 0270.2 复用子用例 0270.1 的拓扑与配置，不单独下发或清理设备配置；设备配置由子用例 0270.1 按上述清理命令恢复。

清理后检查：

- 在 DUTA、DUTB、DUTC、DUTD 执行 `show running-config`，确认设备配置与 3.1 初始状态一致，无本用例残留对象。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 步骤：基线 / 子用例 0270.1：下发初始配置 | 所有配置命令均被接受，无错误回显 |  |  |  |
| 步骤：基线 / 子用例 0270.1：等待就绪并检查 | 在 90s 内轮询，回显包含 `Full` |  |  |  |
| 步骤：基线 / 子用例 0270.1：等待就绪并检查 | 在 90s 内轮询，回显包含 `Full` |  |  |  |
| 步骤：基线 / 子用例 0270.1：等待就绪并检查 | 在 90s 内轮询，回显包含 `Full` |  |  |  |
| 步骤：基线 / 子用例 0270.1：等待就绪并检查 | 在 90s 内轮询，回显包含 `Full` |  |  |  |
| 步骤：基线 / 子用例 0270.1：等待就绪并检查 | 在 90s 内轮询，回显包含 `Session State : Up` |  |  |  |
| 步骤：基线 / 子用例 0270.1：等待就绪并检查 | 在 90s 内轮询，回显包含 `Session State : Up` |  |  |  |
| 步骤：基线 / 子用例 0270.1：等待就绪并检查 | 在 90s 内轮询，回显包含 `Session State : Up` |  |  |  |
| 步骤：基线 / 子用例 0270.1：等待就绪并检查 | 在 90s 内轮询，回显包含 `Session State : Up` |  |  |  |
| 步骤：触发 / 子用例 0270.1：下发触发/恢复配置 | 命令均被接受，设备进入下一观测状态 |  |  |  |
| 步骤：触发 / 子用例 0270.1：下发触发/恢复配置 | 命令均被接受，设备进入下一观测状态 |  |  |  |
| 步骤：触发 / 子用例 0270.1：下发触发/恢复配置 | 命令均被接受，设备进入下一观测状态 |  |  |  |
| 步骤：触发 / 子用例 0270.1：下发触发/恢复配置 | 命令均被接受，设备进入下一观测状态 |  |  |  |
| 步骤：观测 / 子用例 0270.1：等待就绪并检查 | 在 120s 内轮询，回显包含 `BGP state = Established` |  |  |  |
| 步骤：观测 / 子用例 0270.1：等待就绪并检查 | 在 120s 内轮询，回显包含 `BGP state = Established` |  |  |  |
| 步骤：观测 / 子用例 0270.1：等待就绪并检查 | 在 120s 内轮询，回显包含 `203.0.113.0/24`、`10.0.23.2` |  |  |  |
| 步骤：观测 / 子用例 0270.1：等待就绪并检查 | 在 120s 内轮询，回显包含 `203.0.113.0/24`、`10.0.23.2` |  |  |  |
| 步骤：观测 / 子用例 0270.1：等待就绪并检查 | 在 120s 内轮询，回显包含 `203.0.113.0/24`、`10.0.34.1` |  |  |  |
| 步骤：观测 / 子用例 0270.1：等待就绪并检查 | 在 90s 内轮询，回显包含 `203.0.113.0/24` |  |  |  |
| 步骤：观测 / 子用例 0270.1：等待就绪并检查 | 在 90s 内轮询，回显包含 `203.0.113.0/24` |  |  |  |
| 步骤：观测 / 子用例 0270.1：等待就绪并检查 | 在 90s 内轮询，回显包含 `203.0.113.0/24` |  |  |  |
| 步骤：观测 / 子用例 0270.1：等待就绪并检查 | 在 90s 内轮询，回显包含 `10.0.12.2,`、`via` |  |  |  |
| 步骤：观测 / 子用例 0270.1：等待就绪并检查 | 在 120s 内轮询，回显包含 `10.0.23.0/24`、`10.0.41.1` |  |  |  |
| 步骤：等待 / 子用例 0270.1：固定等待 | 等待期间保持流量与设备状态，等待结束后继续观测 |  |  |  |
| 步骤：发送 / 子用例 0270.1：开启抓包（预热） | 抓包会话启动并进入监听状态 |  |  |  |
| 步骤：发送 / 子用例 0270.1：发送预热流量 | 报文按 4.3 参数发送并进入统计 |  |  |  |
| 步骤：等待 / 子用例 0270.1：固定等待 | 等待期间保持流量与设备状态，等待结束后继续观测 |  |  |  |
| 步骤：观测 / 子用例 0270.1：停止流量发送 | 发送停止，接收计数统计完成 |  |  |  |
| 步骤：观测 / 子用例 0270.1：校验接收报文（预热） | 匹配报文数量 大于 90 个，报文字段满足 4.4 协议报文面判据 |  |  |  |
| 步骤：发送 / 子用例 0270.1：开启抓包（正式测量） | 抓包会话启动并进入监听状态 |  |  |  |
| 步骤：发送 / 子用例 0270.1：发送流量（正式测量） | 报文按 4.3 参数连续发送并进入统计 |  |  |  |
| 步骤：等待 / 子用例 0270.1：固定等待 | 等待期间保持流量与设备状态，等待结束后继续观测 |  |  |  |
| 步骤：触发 / 子用例 0270.1：下发触发/恢复配置 | 命令均被接受，设备进入下一观测状态 |  |  |  |
| 步骤：观测 / 子用例 0270.1：等待就绪并检查 | 在 30s 内轮询，回显包含 `203.0.113.0/24` |  |  |  |
| 步骤：观测 / 子用例 0270.1：等待就绪并检查 | 在 90s 内轮询，回显包含 `10.0.41.1,`、`via` |  |  |  |
| 步骤：观测 / 子用例 0270.1：等待就绪并检查 | 在 30s 内轮询，回显包含 `BGP state = Established` |  |  |  |
| 步骤：观测 / 子用例 0270.1：等待就绪并检查 | 在 30s 内轮询，回显包含 `203.0.113.0/24`、`10.0.23.2` |  |  |  |
| 步骤：观测 / 子用例 0270.1：等待就绪并检查 | 在 60s 内轮询，回显包含 `0% packet loss` |  |  |  |
| 步骤：等待 / 子用例 0270.1：固定等待 | 等待期间保持流量与设备状态，等待结束后继续观测 |  |  |  |
| 步骤：观测 / 子用例 0270.1：校验接收报文 | 匹配报文数量 大于 0 个，报文字段满足 4.4 协议报文面判据 |  |  |  |
| 步骤：恢复 / 子用例 0270.1：下发触发/恢复配置 | 命令均被接受，设备进入下一观测状态 |  |  |  |
| 步骤：清理 / 子用例 0270.1：清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 步骤：观测 / 子用例 0270.2：判定正式测量丢包阈值 | 接收匹配报文数量 > 4950 个（5000 包中丢包少于 50 个）；已知缺陷：当前固件下未满足该阈值 |  |  |  |
| 观测：协议状态面 / 子用例 0270.1：DUTA：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |  |  |  |
| 观测：协议状态面 / 子用例 0270.1：DUTB：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |  |  |  |
| 观测：协议状态面 / 子用例 0270.1：DUTC：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |  |  |  |
| 观测：协议状态面 / 子用例 0270.1：DUTD：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |  |  |  |
| 观测：协议状态面 / 子用例 0270.1：DUTA：`show bfd session detail` | 在 90s 内轮询，回显包含 `Session State : Up` |  |  |  |
| 观测：协议状态面 / 子用例 0270.1：DUTB：`show bfd session detail` | 在 90s 内轮询，回显包含 `Session State : Up` |  |  |  |
| 观测：协议状态面 / 子用例 0270.1：DUTC：`show bfd session detail` | 在 90s 内轮询，回显包含 `Session State : Up` |  |  |  |
| 观测：协议状态面 / 子用例 0270.1：DUTD：`show bfd session detail` | 在 90s 内轮询，回显包含 `Session State : Up` |  |  |  |
| 观测：协议状态面 / 子用例 0270.1：DUTA：`show ip bgp neighbors 3.3.3.3` | 在 120s 内轮询，回显包含 `BGP state = Established` |  |  |  |
| 观测：协议状态面 / 子用例 0270.1：DUTC：`show ip bgp neighbors 1.1.1.1` | 在 120s 内轮询，回显包含 `BGP state = Established` |  |  |  |
| 观测：协议状态面 / 子用例 0270.1：DUTA：`show ip bgp 203.0.113.0/24` | 在 120s 内轮询，回显包含 `203.0.113.0/24`、`10.0.23.2` |  |  |  |
| 观测：协议状态面 / 子用例 0270.1：DUTB：`show ip bgp 203.0.113.0/24` | 在 120s 内轮询，回显包含 `203.0.113.0/24`、`10.0.23.2` |  |  |  |
| 观测：协议状态面 / 子用例 0270.1：DUTD：`show ip bgp 203.0.113.0/24` | 在 120s 内轮询，回显包含 `203.0.113.0/24`、`10.0.34.1` |  |  |  |
| 观测：表项面 / 子用例 0270.1：DUTB：`show ip route 203.0.113.2` | 在 90s 内轮询，回显包含 `203.0.113.0/24` |  |  |  |
| 观测：表项面 / 子用例 0270.1：DUTD：`show ip route 203.0.113.2` | 在 90s 内轮询，回显包含 `203.0.113.0/24` |  |  |  |
| 观测：表项面 / 子用例 0270.1：DUTA：`show ip route 203.0.113.2` | 在 90s 内轮询，回显包含 `203.0.113.0/24` |  |  |  |
| 观测：表项面 / 子用例 0270.1：DUTA：`show ip route 10.0.23.2` | 在 90s 内轮询，回显包含 `10.0.12.2,`、`via` |  |  |  |
| 观测：协议状态面 / 子用例 0270.1：DUTA：`show ip ospf fast-reroute per-prefix` | 在 120s 内轮询，回显包含 `10.0.23.0/24`、`10.0.41.1` |  |  |  |
| 观测：协议报文面 / 子用例 0270.1：StreamPort.B 抓包字段匹配 | 期望接收报文：IPv4 198.51.100.2 → 203.0.113.2 |  |  |  |
| 观测：转发面 / 子用例 0270.1：StreamPort.B 预热抓包计数统计 | 匹配报文数量 > 90 个 |  |  |  |
| 观测：表项面 / 子用例 0270.1：DUTA：`show ip route 203.0.113.2` | 在 30s 内轮询，回显包含 `203.0.113.0/24` |  |  |  |
| 观测：表项面 / 子用例 0270.1：DUTA：`show ip route 10.0.23.2` | 在 90s 内轮询，回显包含 `10.0.41.1,`、`via` |  |  |  |
| 观测：协议状态面 / 子用例 0270.1：DUTA：`show ip bgp neighbors 3.3.3.3` | 在 30s 内轮询，回显包含 `BGP state = Established` |  |  |  |
| 观测：协议状态面 / 子用例 0270.1：DUTA：`show ip bgp 203.0.113.0/24` | 在 30s 内轮询，回显包含 `203.0.113.0/24`、`10.0.23.2` |  |  |  |
| 观测：转发面 / 子用例 0270.1：DUTA：`ping 3.3.3.3` | 在 60s 内轮询，回显包含 `0% packet loss` |  |  |  |
| 观测：转发面 / 子用例 0270.1：StreamPort.B 正式测量抓包计数统计 | 匹配报文数量 > 0 个 |  |  |  |
| 观测：恢复 / 资源面 / 子用例 0270.1：第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |  |  |  |
| 观测：转发面 / 子用例 0270.2：StreamPort.B 正式测量抓包计数统计 | 接收匹配报文数量 > 4950 个（5000 包中丢包少于 50 个）；已知缺陷：当前固件下倒换丢包超过 50 个 |  |  |  |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0270.1` |  |  |  |
| `0270.2` |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
