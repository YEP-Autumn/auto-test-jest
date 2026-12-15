# link+node LFA 在链路故障和节点故障下 1 包/ms 流量丢包均少于 50 个

## 1. 基本信息

- 用例编号：`0030`
- 用例标题：link+node LFA 在链路故障和节点故障下 1 包/ms 流量丢包均少于 50 个
- 所属特性 / 分组：`05-IP_ROUTE` / `03-ospf` / `02-ospf_lfa`
- 级别：P1
- 类型：流量

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default`；支持本用例所需端口与特性 |
| 软件版本 | `show ip route` 输出 `repair path` |
| License | 无 |
| 端口数量 | 5 台 DUT，A~E |
| 测试仪端口数量 | 2 个（StreamPort.A、StreamPort.B） |

## 2. 组网与拓扑

```text
                             +--------+                   +--------+
    +------------ <=> PortC--|  DUTB  |--PortB <=> PortA--|  DUTC  |--PortC <=> StreamPort.B
    |                        +---+----+                   +---+----+
    |                            |                            |
    |                          PortA                        PortB
    |                            |                            |
  PortB                        PortA                        PortB
    |                            |                            |
+---+----+                   +---+----+                   +---+----+
|  DUTD  |--PortA <=> PortB--|  DUTA  |--PortC <=> PortA--|  DUTE  |
+--------+                   +---+----+                   +--------+
                                 |
                               PortD <=> StreamPort.A
```

| 设备 | 接口 | 对端设备 | 对端接口 |
| --- | --- | --- | --- |
| 测试仪 | StreamPort.A | DUTA | PortD |
| DUTA | PortA | DUTB | PortA |
| DUTB | PortB | DUTC | PortA |
| DUTA | PortB | DUTD | PortA |
| DUTD | PortB | DUTB | PortC |
| DUTA | PortC | DUTE | PortA |
| DUTE | PortB | DUTC | PortB |
| DUTC | PortC | 测试仪 | StreamPort.B |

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
ip ospf cost 1
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface PortB
no switchport
no shutdown
ip address 10.0.14.1/24
ip ospf network point-to-point
ip ospf cost 10
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface PortC
no switchport
no shutdown
ip address 10.0.15.1/24
ip ospf network point-to-point
ip ospf cost 5
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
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
router-id 1.1.1.1
network 10.0.12.0/24 area 0
network 10.0.14.0/24 area 0
network 10.0.15.0/24 area 0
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
ip ospf cost 1
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface PortB
no switchport
no shutdown
ip address 10.0.23.1/24
ip ospf network point-to-point
ip ospf cost 1
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface PortC
no switchport
no shutdown
ip address 10.0.24.2/24
ip ospf network point-to-point
ip ospf cost 10
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface loopback0
ip address 2.2.2.2/32
no shutdown
exit
router ospf
router-id 2.2.2.2
network 10.0.12.0/24 area 0
network 10.0.23.0/24 area 0
network 10.0.24.0/24 area 0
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
ip address 10.0.23.2/24
ip ospf network point-to-point
ip ospf cost 1
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface PortB
no switchport
no shutdown
ip address 10.0.35.2/24
ip ospf network point-to-point
ip ospf cost 5
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface PortC
no switchport
no shutdown
ip address 203.0.113.1/24
exit
interface loopback0
ip address 3.3.3.3/32
no shutdown
exit
arp 203.0.113.2 0002.0002.0002
router ospf
router-id 3.3.3.3
network 10.0.23.0/24 area 0
network 10.0.35.0/24 area 0
network 203.0.113.0/24 area 0
network 3.3.3.3/32 area 0
fast-reroute per-prefix enable
exit
end
```

DUTD：

```text
configure terminal
interface PortA
no switchport
no shutdown
ip address 10.0.14.2/24
ip ospf network point-to-point
ip ospf cost 10
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface PortB
no switchport
no shutdown
ip address 10.0.24.1/24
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
router-id 4.4.4.4
network 10.0.14.0/24 area 0
network 10.0.24.0/24 area 0
network 4.4.4.4/32 area 0
fast-reroute per-prefix enable
exit
end
```

DUTE：

```text
configure terminal
interface PortA
no switchport
no shutdown
ip address 10.0.15.2/24
ip ospf network point-to-point
ip ospf cost 5
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface PortB
no switchport
no shutdown
ip address 10.0.35.1/24
ip ospf network point-to-point
ip ospf cost 5
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface loopback0
ip address 5.5.5.5/32
no shutdown
exit
router ospf
router-id 5.5.5.5
network 10.0.15.0/24 area 0
network 10.0.35.0/24 area 0
network 5.5.5.5/32 area 0
fast-reroute per-prefix enable
exit
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 下发初始配置 | 按 4.1 在 DUTA、DUTB、DUTC、DUTD、DUTE 下发配置 | 所有配置命令均被接受，无错误回显 |
| 基线 | 等待就绪并检查 | DUTA：`show ip ospf neighbor` | 在 120s 内轮询，回显包含 `Full` |
| 基线 | 等待就绪并检查 | DUTB：`show ip ospf neighbor` | 在 120s 内轮询，回显包含 `Full` |
| 基线 | 等待就绪并检查 | DUTC：`show ip ospf neighbor` | 在 120s 内轮询，回显包含 `Full` |
| 基线 | 等待就绪并检查 | DUTD：`show ip ospf neighbor` | 在 120s 内轮询，回显包含 `Full` |
| 基线 | 等待就绪并检查 | DUTE：`show ip ospf neighbor` | 在 120s 内轮询，回显包含 `Full` |
| 基线 | 等待就绪并检查 | DUTA：`show bfd session detail` | 在 90s 内轮询，回显包含 `Session State : Up` |
| 基线 | 等待就绪并检查 | DUTB：`show bfd session detail` | 在 90s 内轮询，回显包含 `Session State : Up` |
| 基线 | 等待就绪并检查 | DUTC：`show bfd session detail` | 在 90s 内轮询，回显包含 `Session State : Up` |
| 基线 | 等待就绪并检查 | DUTD：`show bfd session detail` | 在 90s 内轮询，回显包含 `Session State : Up` |
| 基线 | 等待就绪并检查 | DUTE：`show bfd session detail` | 在 90s 内轮询，回显包含 `Session State : Up` |
| 基线 | 等待就绪并检查 | DUTA：`show ip ospf route` | 在 90s 内轮询，回显包含 `3.3.3.3/32` |
| 基线 | 等待就绪并检查 | DUTA：`show ip ospf fast-reroute per-prefix` | 在 90s 内轮询，回显包含 `Protected by LFA`，且其后的保护前缀计数为大于 0 的整数 |
| 基线 | 等待就绪并检查 | DUTA：`show ip ospf fast-reroute per-prefix` | 在 120s 内轮询，回显包含 `3.3.3.3/32`、`link+node`、`2.2.2.2`、`10.0.15.2` |
| 基线 | 查询并校验 | DUTA：`show ip ospf fast-reroute per-prefix` | 回显同时包含 `Fast-reroute per-prefix` 与 `enabled`，且 `Protected by LFA` 的取值为大于 0 的整数；`3.3.3.3/32`、`link+node`、`2.2.2.2`、`10.0.15.2` |
| 基线 | 查询并校验 | DUTA：`show ip ospf fast-reroute per-prefix` | 回显不包含同一行依次包含 `3.3.3.3/32`、`2.2.2.2`、`10.0.14.2` 的 LFA 表项 |
| 基线 | 等待就绪并检查 | DUTA：`show ip route 3.3.3.3` | 在 90s 内轮询，回显包含 `10.0.12.2,`、`via`、`repair path: 10.0.15.2 via` |
| 基线 | 等待就绪并检查 | DUTA：`ping 3.3.3.3` | 在 60s 内轮询，回显包含 `0% packet loss` |
| 发送 | 开启抓包 | StreamPort.B 开始抓包 | 抓包会话启动并进入监听状态 |
| 发送 | 发送流量 | StreamPort.A 按 4.3 参数发送报文 | 报文按 4.3 参数发送并进入统计 |
| 等待 | 固定等待 | 等待 1s | 等待期间保持流量与设备状态，等待结束后继续观测 |
| 触发 | 下发触发/恢复配置 | DUTB：`interface PortA；shutdown` | 命令均被接受，设备进入下一观测状态 |
| 观测 | 等待就绪并检查 | DUTA：`show ip route 3.3.3.3` | 在 90s 内轮询，回显包含 `10.0.15.2,`、`via` |
| 观测 | 等待就绪并检查 | DUTA：`show ip route 203.0.113.2` | 在 90s 内轮询，回显包含 `10.0.15.2,`、`via` |
| 观测 | 等待就绪并检查 | DUTA：`ping 3.3.3.3` | 在 60s 内轮询，回显包含 `0% packet loss` |
| 等待 | 固定等待 | 等待 12s | 等待期间保持流量与设备状态，等待结束后继续观测 |
| 观测 | 停止流量发送 | 停止 StreamPort.A 发送 | 发送停止，接收计数统计完成 |
| 观测 | 校验接收报文 | StreamPort.B 抓包匹配与计数检查 | 匹配报文数量 大于 4950 个，报文字段满足 4.4 协议报文面判据 |
| 恢复 | 下发触发/恢复配置 | DUTB：`interface PortA；no shutdown` | 命令均被接受，设备进入下一观测状态 |
| 观测 | 等待就绪并检查 | DUTA：`show ip ospf neighbor` | 在 120s 内轮询，回显包含 `10.0.12.2` |
| 观测 | 等待就绪并检查 | DUTA：`show ip route 3.3.3.3` | 在 90s 内轮询，回显包含 `10.0.12.2,`、`via` |
| 观测 | 等待就绪并检查 | DUTA：`show ip route 203.0.113.2` | 在 90s 内轮询，回显包含 `10.0.12.2,`、`via` |
| 观测 | 等待就绪并检查 | DUTA：`show ip ospf fast-reroute per-prefix` | 在 120s 内轮询，回显包含 `3.3.3.3/32`、`link+node`、`2.2.2.2`、`10.0.15.2` |
| 观测 | 等待就绪并检查 | DUTA：`show ip route 3.3.3.3` | 在 90s 内轮询，回显包含 `repair path: 10.0.15.2 via` |
| 观测 | 等待就绪并检查 | DUTA：`ping 3.3.3.3` | 在 60s 内轮询，回显包含 `0% packet loss` |
| 发送 | 开启抓包 | StreamPort.B 开始抓包 | 抓包会话启动并进入监听状态 |
| 发送 | 发送流量 | StreamPort.A 按 4.3 参数发送报文 | 报文按 4.3 参数发送并进入统计 |
| 等待 | 固定等待 | 等待 1s | 等待期间保持流量与设备状态，等待结束后继续观测 |
| 恢复 | 下发触发/恢复配置 | DUTB：`interface PortA；shutdown；exit；interface PortB；shutdown；exit；interface PortC；shutdown` | 命令均被接受，设备进入下一观测状态 |
| 观测 | 等待就绪并检查 | DUTA：`show ip route 3.3.3.3` | 在 90s 内轮询，回显包含 `10.0.15.2,`、`via` |
| 观测 | 等待就绪并检查 | DUTA：`show ip route 203.0.113.2` | 在 90s 内轮询，回显包含 `10.0.15.2,`、`via` |
| 观测 | 等待就绪并检查 | DUTA：`ping 3.3.3.3` | 在 60s 内轮询，回显包含 `0% packet loss` |
| 等待 | 固定等待 | 等待 12s | 等待期间保持流量与设备状态，等待结束后继续观测 |
| 观测 | 停止流量发送 | 停止 StreamPort.A 发送 | 发送停止，接收计数统计完成 |
| 观测 | 校验接收报文 | StreamPort.B 抓包匹配与计数检查 | 匹配报文数量 大于 4950 个，报文字段满足 4.4 协议报文面判据 |
| 恢复 | 下发触发/恢复配置 | DUTB：`interface PortA；no shutdown；exit；interface PortB；no shutdown；exit；interface PortC；no shutdown` | 命令均被接受，设备进入下一观测状态 |
| 观测 | 等待就绪并检查 | DUTA：`show ip ospf neighbor` | 在 120s 内轮询，回显包含 `10.0.12.2` |
| 观测 | 等待就绪并检查 | DUTA：`show ip route 3.3.3.3` | 在 90s 内轮询，回显包含 `10.0.12.2,`、`via` |
| 观测 | 等待就绪并检查 | DUTA：`show ip route 203.0.113.2` | 在 90s 内轮询，回显包含 `10.0.12.2,`、`via` |
| 观测 | 等待就绪并检查 | DUTA：`show ip ospf fast-reroute per-prefix` | 在 120s 内轮询，回显包含 `3.3.3.3/32`、`link+node`、`2.2.2.2`、`10.0.15.2` |
| 观测 | 等待就绪并检查 | DUTA：`show ip route 3.3.3.3` | 在 90s 内轮询，回显包含 `repair path: 10.0.15.2 via` |
| 观测 | 等待就绪并检查 | DUTA：`ping 3.3.3.3` | 在 60s 内轮询，回显包含 `0% packet loss` |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.3 流量参数

- 发送方式：测试仪
- 发送端口：StreamPort.A
- 接收端口：StreamPort.B
- 报文特征（含帧长）：发送报文：Ethernet 目的 MAC DUTA 路由 MAC，源 MAC 00:00:00:44:55:66，类型 0x0800；IPv4 198.51.100.2 → 203.0.113.2，协议 UDP；UDP 1234 → 5678。接收匹配报文：IPv4 198.51.100.2 → 203.0.113.2；UDP 1234 → 5678；帧长：显式指定字段之外按测试仪默认帧长封装
- 发送模式与速率：BURST 突发发送，burst 数量 5000，每 burst 1 包，间隔 1ms，速率 1000 帧/s
- 发送数量 / 时长：BURST 共发送 5000 个 burst（每 burst 1 包）；接收匹配数量大于 4950 个；中途等待 1s；中途等待 12s

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | DUTA：`show ip ospf neighbor` | 在 120s 内轮询，回显包含 `Full` |
| 协议状态面 | DUTB：`show ip ospf neighbor` | 在 120s 内轮询，回显包含 `Full` |
| 协议状态面 | DUTC：`show ip ospf neighbor` | 在 120s 内轮询，回显包含 `Full` |
| 协议状态面 | DUTD：`show ip ospf neighbor` | 在 120s 内轮询，回显包含 `Full` |
| 协议状态面 | DUTE：`show ip ospf neighbor` | 在 120s 内轮询，回显包含 `Full` |
| 协议状态面 | DUTA：`show bfd session detail` | 在 90s 内轮询，回显包含 `Session State : Up` |
| 协议状态面 | DUTB：`show bfd session detail` | 在 90s 内轮询，回显包含 `Session State : Up` |
| 协议状态面 | DUTC：`show bfd session detail` | 在 90s 内轮询，回显包含 `Session State : Up` |
| 协议状态面 | DUTD：`show bfd session detail` | 在 90s 内轮询，回显包含 `Session State : Up` |
| 协议状态面 | DUTE：`show bfd session detail` | 在 90s 内轮询，回显包含 `Session State : Up` |
| 协议状态面 | DUTA：`show ip ospf route` | 在 90s 内轮询，回显包含 `3.3.3.3/32` |
| 协议状态面 | DUTA：`show ip ospf fast-reroute per-prefix` | 在 90s 内轮询，回显包含 `Protected by LFA`，且其后的保护前缀计数为大于 0 的整数 |
| 协议状态面 | DUTA：`show ip ospf fast-reroute per-prefix` | 在 120s 内轮询，回显包含 `3.3.3.3/32`、`link+node`、`2.2.2.2`、`10.0.15.2` |
| 协议状态面 | DUTA：`show ip ospf fast-reroute per-prefix` | 回显同时包含 `Fast-reroute per-prefix` 与 `enabled`，且 `Protected by LFA` 的取值为大于 0 的整数；`3.3.3.3/32`、`link+node`、`2.2.2.2`、`10.0.15.2` |
| 协议状态面 | DUTA：`show ip ospf fast-reroute per-prefix` | 回显不包含同一行依次包含 `3.3.3.3/32`、`2.2.2.2`、`10.0.14.2` 的 LFA 表项 |
| 表项面 | DUTA：`show ip route 3.3.3.3` | 在 90s 内轮询，回显包含 `10.0.12.2,`、`via`、`repair path: 10.0.15.2 via` |
| 转发面 | DUTA：`ping 3.3.3.3` | 在 60s 内轮询，回显包含 `0% packet loss` |
| 表项面 | DUTA：`show ip route 3.3.3.3` | 在 90s 内轮询，回显包含 `10.0.15.2,`、`via` |
| 表项面 | DUTA：`show ip route 203.0.113.2` | 在 90s 内轮询，回显包含 `10.0.15.2,`、`via` |
| 协议报文面 | StreamPort.B 抓包字段匹配 | 期望接收报文：IPv4 198.51.100.2 → 203.0.113.2；UDP 1234 → 5678 |
| 转发面 | StreamPort.B 抓包计数统计 | 匹配报文数量 大于 4950 个 |
| 转发面 | StreamPort.B 抓包计数统计 | 匹配报文数量 大于 4950 个 |
| 协议状态面 | DUTA：`show ip ospf neighbor` | 在 120s 内轮询，回显包含 `10.0.12.2` |
| 表项面 | DUTA：`show ip route 3.3.3.3` | 在 90s 内轮询，回显包含 `10.0.12.2,`、`via` |
| 表项面 | DUTA：`show ip route 203.0.113.2` | 在 90s 内轮询，回显包含 `10.0.12.2,`、`via` |
| 表项面 | DUTA：`show ip route 3.3.3.3` | 在 90s 内轮询，回显包含 `repair path: 10.0.15.2 via` |
| 恢复 / 资源面 | 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

DUTA：

```text
configure terminal
no router ospf
interface PortA
no shutdown
no ip ospf cost
no ip ospf bfd
no bfd interval
no ip ospf network
no ip address
switchport
exit
interface PortB
no shutdown
no ip ospf cost
no ip ospf bfd
no bfd interval
no ip ospf network
no ip address
switchport
exit
interface PortC
no shutdown
no ip ospf cost
no ip ospf bfd
no bfd interval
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

DUTB：

```text
configure terminal
no router ospf
interface PortA
no shutdown
no ip ospf cost
no ip ospf bfd
no bfd interval
no ip ospf network
no ip address
switchport
exit
interface PortB
no shutdown
no ip ospf cost
no ip ospf bfd
no bfd interval
no ip ospf network
no ip address
switchport
exit
interface PortC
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

DUTC：

```text
configure terminal
no router ospf
interface PortA
no shutdown
no ip ospf cost
no ip ospf bfd
no bfd interval
no ip ospf network
no ip address
switchport
exit
interface PortB
no shutdown
no ip ospf cost
no ip ospf bfd
no bfd interval
no ip ospf network
no ip address
switchport
exit
interface PortC
no shutdown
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
interface PortA
no shutdown
no ip ospf cost
no ip ospf bfd
no bfd interval
no ip ospf network
no ip address
switchport
exit
interface PortB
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

DUTE：

```text
configure terminal
no router ospf
interface PortA
no shutdown
no ip ospf cost
no ip ospf bfd
no bfd interval
no ip ospf network
no ip address
switchport
exit
interface PortB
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

- 在 DUTA、DUTB、DUTC、DUTD、DUTE 执行 `show running-config`，确认 4.1 与 4.2 中新增的配置对象均已删除，残留对象数 = 0。
- 清理命令返回成功，无 `% Invalid input`、`% Incomplete command` 等错误回显。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 步骤：基线 / 下发初始配置 | 所有配置命令均被接受，无错误回显 |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 120s 内轮询，回显包含 `Full` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 120s 内轮询，回显包含 `Full` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 120s 内轮询，回显包含 `Full` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 120s 内轮询，回显包含 `Full` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 120s 内轮询，回显包含 `Full` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `Session State : Up` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `Session State : Up` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `Session State : Up` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `Session State : Up` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `Session State : Up` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `3.3.3.3/32` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `Protected by LFA`，且其后的保护前缀计数为大于 0 的整数 |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 120s 内轮询，回显包含 `3.3.3.3/32`、`link+node`、`2.2.2.2`、`10.0.15.2` |  |  |  |
| 步骤：基线 / 查询并校验 | 回显同时包含 `Fast-reroute per-prefix` 与 `enabled`，且 `Protected by LFA` 的取值为大于 0 的整数；`3.3.3.3/32`、`link+node`、`2.2.2.2`、`10.0.15.2` |  |  |  |
| 步骤：基线 / 查询并校验 | 回显不包含同一行依次包含 `3.3.3.3/32`、`2.2.2.2`、`10.0.14.2` 的 LFA 表项 |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `10.0.12.2,`、`via`、`repair path: 10.0.15.2 via` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `0% packet loss` |  |  |  |
| 步骤：发送 / 开启抓包 | 抓包会话启动并进入监听状态 |  |  |  |
| 步骤：发送 / 发送流量 | 报文按 4.3 参数发送并进入统计 |  |  |  |
| 步骤：等待 / 固定等待 | 等待期间保持流量与设备状态，等待结束后继续观测 |  |  |  |
| 步骤：触发 / 下发触发/恢复配置 | 命令均被接受，设备进入下一观测状态 |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `10.0.15.2,`、`via` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `10.0.15.2,`、`via` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `0% packet loss` |  |  |  |
| 步骤：等待 / 固定等待 | 等待期间保持流量与设备状态，等待结束后继续观测 |  |  |  |
| 步骤：观测 / 停止流量发送 | 发送停止，接收计数统计完成 |  |  |  |
| 步骤：观测 / 校验接收报文 | 匹配报文数量 大于 4950 个，报文字段满足 4.4 协议报文面判据 |  |  |  |
| 步骤：恢复 / 下发触发/恢复配置 | 命令均被接受，设备进入下一观测状态 |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 120s 内轮询，回显包含 `10.0.12.2` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `10.0.12.2,`、`via` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `10.0.12.2,`、`via` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 120s 内轮询，回显包含 `3.3.3.3/32`、`link+node`、`2.2.2.2`、`10.0.15.2` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `repair path: 10.0.15.2 via` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `0% packet loss` |  |  |  |
| 步骤：发送 / 开启抓包 | 抓包会话启动并进入监听状态 |  |  |  |
| 步骤：发送 / 发送流量 | 报文按 4.3 参数发送并进入统计 |  |  |  |
| 步骤：等待 / 固定等待 | 等待期间保持流量与设备状态，等待结束后继续观测 |  |  |  |
| 步骤：恢复 / 下发触发/恢复配置 | 命令均被接受，设备进入下一观测状态 |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `10.0.15.2,`、`via` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `10.0.15.2,`、`via` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `0% packet loss` |  |  |  |
| 步骤：等待 / 固定等待 | 等待期间保持流量与设备状态，等待结束后继续观测 |  |  |  |
| 步骤：观测 / 停止流量发送 | 发送停止，接收计数统计完成 |  |  |  |
| 步骤：观测 / 校验接收报文 | 匹配报文数量 大于 4950 个，报文字段满足 4.4 协议报文面判据 |  |  |  |
| 步骤：恢复 / 下发触发/恢复配置 | 命令均被接受，设备进入下一观测状态 |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 120s 内轮询，回显包含 `10.0.12.2` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `10.0.12.2,`、`via` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `10.0.12.2,`、`via` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 120s 内轮询，回显包含 `3.3.3.3/32`、`link+node`、`2.2.2.2`、`10.0.15.2` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `repair path: 10.0.15.2 via` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `0% packet loss` |  |  |  |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 观测：协议状态面 / DUTA：`show ip ospf neighbor` | 在 120s 内轮询，回显包含 `Full` |  |  |  |
| 观测：协议状态面 / DUTB：`show ip ospf neighbor` | 在 120s 内轮询，回显包含 `Full` |  |  |  |
| 观测：协议状态面 / DUTC：`show ip ospf neighbor` | 在 120s 内轮询，回显包含 `Full` |  |  |  |
| 观测：协议状态面 / DUTD：`show ip ospf neighbor` | 在 120s 内轮询，回显包含 `Full` |  |  |  |
| 观测：协议状态面 / DUTE：`show ip ospf neighbor` | 在 120s 内轮询，回显包含 `Full` |  |  |  |
| 观测：协议状态面 / DUTA：`show bfd session detail` | 在 90s 内轮询，回显包含 `Session State : Up` |  |  |  |
| 观测：协议状态面 / DUTB：`show bfd session detail` | 在 90s 内轮询，回显包含 `Session State : Up` |  |  |  |
| 观测：协议状态面 / DUTC：`show bfd session detail` | 在 90s 内轮询，回显包含 `Session State : Up` |  |  |  |
| 观测：协议状态面 / DUTD：`show bfd session detail` | 在 90s 内轮询，回显包含 `Session State : Up` |  |  |  |
| 观测：协议状态面 / DUTE：`show bfd session detail` | 在 90s 内轮询，回显包含 `Session State : Up` |  |  |  |
| 观测：协议状态面 / DUTA：`show ip ospf route` | 在 90s 内轮询，回显包含 `3.3.3.3/32` |  |  |  |
| 观测：协议状态面 / DUTA：`show ip ospf fast-reroute per-prefix` | 在 90s 内轮询，回显包含 `Protected by LFA`，且其后的保护前缀计数为大于 0 的整数 |  |  |  |
| 观测：协议状态面 / DUTA：`show ip ospf fast-reroute per-prefix` | 在 120s 内轮询，回显包含 `3.3.3.3/32`、`link+node`、`2.2.2.2`、`10.0.15.2` |  |  |  |
| 观测：协议状态面 / DUTA：`show ip ospf fast-reroute per-prefix` | 回显同时包含 `Fast-reroute per-prefix` 与 `enabled`，且 `Protected by LFA` 的取值为大于 0 的整数；`3.3.3.3/32`、`link+node`、`2.2.2.2`、`10.0.15.2` |  |  |  |
| 观测：协议状态面 / DUTA：`show ip ospf fast-reroute per-prefix` | 回显不包含同一行依次包含 `3.3.3.3/32`、`2.2.2.2`、`10.0.14.2` 的 LFA 表项 |  |  |  |
| 观测：表项面 / DUTA：`show ip route 3.3.3.3` | 在 90s 内轮询，回显包含 `10.0.12.2,`、`via`、`repair path: 10.0.15.2 via` |  |  |  |
| 观测：转发面 / DUTA：`ping 3.3.3.3` | 在 60s 内轮询，回显包含 `0% packet loss` |  |  |  |
| 观测：表项面 / DUTA：`show ip route 3.3.3.3` | 在 90s 内轮询，回显包含 `10.0.15.2,`、`via` |  |  |  |
| 观测：表项面 / DUTA：`show ip route 203.0.113.2` | 在 90s 内轮询，回显包含 `10.0.15.2,`、`via` |  |  |  |
| 观测：协议报文面 / StreamPort.B 抓包字段匹配 | 期望接收报文：IPv4 198.51.100.2 → 203.0.113.2；UDP 1234 → 5678 |  |  |  |
| 观测：转发面 / StreamPort.B 抓包计数统计 | 匹配报文数量 大于 4950 个 |  |  |  |
| 观测：转发面 / StreamPort.B 抓包计数统计 | 匹配报文数量 大于 4950 个 |  |  |  |
| 观测：协议状态面 / DUTA：`show ip ospf neighbor` | 在 120s 内轮询，回显包含 `10.0.12.2` |  |  |  |
| 观测：表项面 / DUTA：`show ip route 3.3.3.3` | 在 90s 内轮询，回显包含 `10.0.12.2,`、`via` |  |  |  |
| 观测：表项面 / DUTA：`show ip route 203.0.113.2` | 在 90s 内轮询，回显包含 `10.0.12.2,`、`via` |  |  |  |
| 观测：表项面 / DUTA：`show ip route 3.3.3.3` | 在 90s 内轮询，回显包含 `repair path: 10.0.15.2 via` |  |  |  |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
