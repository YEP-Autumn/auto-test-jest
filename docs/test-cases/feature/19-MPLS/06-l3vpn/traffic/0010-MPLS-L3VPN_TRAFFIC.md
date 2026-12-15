# 测试MPLS L3VPN VRF ping 连通性并触发未知邻居 ARP

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：测试MPLS L3VPN VRF ping 连通性并触发未知邻居 ARP
- 所属特性 / 分组：`19-MPLS` / `06-l3vpn`
- 级别：P1
- 类型：流量

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`mpls` |
| 软件版本 | 支持本用例特性的软件版本，且接受 4.1 中全部命令 |
| License | 支持MPLS 基础相关命令 |
| 端口数量 | 至少 3 个可配置接口 |
| 测试仪端口数量 | 2 个（StreamPort.A、StreamPort.B） |

## 2. 组网与拓扑

```text
                        +--------+                   +--------+
                        |        |--PortA <=> PortA--|        |
StreamPort.A <=> PortD--|  DUTA  |                   |  DUTB  |--PortD <=> StreamPort.B
                        |        |--PortC <=> PortC--|        |
                        +--------+                   +--------+
```

| 设备 | 接口 | 对端设备 | 对端接口 |
| --- | --- | --- | --- |
| 测试仪 | StreamPort.A | DUTA | PortD |
| DUTA | PortA | DUTB | PortA |
| DUTA | PortC | DUTB | PortC |
| DUTB | PortD | 测试仪 | StreamPort.B |

## 3. 预置条件

### 3.1 初始状态

- 初始状态：DUT 接口处于默认二层状态；本用例涉及的 VLAN、VRF、协议进程、静态路由、ACL、QoS 对象及隧道均为空；测试仪端口（StreamPort.A、StreamPort.B）已按第 2 章拓扑连接；设备可通过管理网或带内口登录并进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
ip vrf vpn1
rd 1:1
route-target both 1:1
exit
interface PortA
no switchport
label-switching
ip address 1.1.1.1/24
enable-ldp
exit
interface PortD
no switchport
ip vrf forwarding vpn1
ip address 2.2.2.2/24
exit
interface loopback0
ip address 5.5.5.5/32
exit
router ospf
redistribute connected
network 1.1.1.0/24 area 0
exit
router bgp 1
neighbor 6.6.6.6 remote-as 1
neighbor 6.6.6.6 update-source loopback0
address-family vpnv4 unicast
neighbor 6.6.6.6 activate
neighbor 6.6.6.6 send-community both
exit-address-family
address-family ipv4 vrf vpn1
redistribute connected
exit-address-family
exit
router ldp
router-id 5.5.5.5
end
```

DUTB：

```text
configure terminal
ip vrf vpn1
rd 1:1
route-target both 1:1
exit
interface PortA
no switchport
label-switching
ip address 1.1.1.2/24
enable-ldp
exit
interface PortD
no switchport
ip vrf forwarding vpn1
ip address 3.3.3.3/24
exit
interface loopback0
ip address 6.6.6.6/32
exit
router ospf
redistribute connected
network 1.1.1.0/24 area 0
exit
router bgp 1
neighbor 5.5.5.5 remote-as 1
neighbor 5.5.5.5 update-source loopback0
address-family vpnv4 unicast
neighbor 5.5.5.5 activate
neighbor 5.5.5.5 send-community both
exit-address-family
address-family ipv4 vrf vpn1
redistribute connected
exit-address-family
exit
router ldp
router-id 6.6.6.6
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 下发初始配置 | 按 4.1 在 DUTA、DUTB 下发配置 | 所有配置命令均被接受，无错误回显 |
| 基线 | 等待就绪并检查 | DUTA：`show ip ospf neighbor` | 在 80s 内轮询，回显包含 `Full` |
| 基线 | 等待就绪并检查 | DUTA：`show ip route 6.6.6.6/32` | 在 30s 内轮询，回显包含 `6.6.6.6` |
| 基线 | 等待就绪并检查 | DUTA：`show ip bgp neighbors` | 在 60s 内轮询，回显包含 `BGP state = Established` |
| 触发 | 下发触发/恢复配置 | DUTA：`clear ldp session *` | 命令执行成功，触发 LDP 会话重建，后续轮询等待会话恢复 OPERATIONAL |
| 观测 | 等待就绪并检查 | DUTA：`show ldp session` | 在 90s 内轮询，回显包含 `OPERATIONAL` |
| 发送 | 开启抓包 | StreamPort.B 开始抓包 | 抓包会话启动并进入监听状态 |
| 观测 | 查询并校验 | DUTA：`ping vrf vpn1 -a 2.2.2.2 3.3.3.3` | 回显包含 `0% packet loss` |
| 触发 | 下发触发/恢复配置 | DUTA：`ping vrf vpn1 -a 2.2.2.2 3.3.3.100` | 命令已执行并触发对 3.3.3.100 的 ARP 请求；该地址无主机应答，不要求 ping 成功 |
| 观测 | 校验接收报文 | StreamPort.B 抓包匹配与计数检查 | 匹配报文数量 大于 0 个，报文字段满足 4.4 协议报文面判据 |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.3 流量参数

- 发送方式：无（仅测试仪抓包检查）
- 发送端口：无
- 接收端口：StreamPort.B
- 报文特征（含帧长）：接收匹配报文：ARP 报文，目标 IP 3.3.3.100；帧长：显式指定字段之外按测试仪默认帧长封装
- 发送模式与速率：无（仅抓包/接收检查）
- 发送数量 / 时长：接收匹配数量大于 0 个

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | DUTA：`show ip ospf neighbor` | 在 80s 内轮询，回显包含 `Full` |
| 表项面 | DUTA：`show ip route 6.6.6.6/32` | 在 30s 内轮询，回显包含 `6.6.6.6` |
| 协议状态面 | DUTA：`show ip bgp neighbors` | 在 60s 内轮询，回显包含 `BGP state = Established` |
| 协议状态面 | DUTA：`show ldp session` | 在 90s 内轮询，回显包含 `OPERATIONAL` |
| 转发面 | DUTA：`ping vrf vpn1 -a 2.2.2.2 3.3.3.3` | 回显包含 `0% packet loss` |
| 协议报文面 | StreamPort.B 抓包字段匹配 | 期望接收报文：ARP 报文，目标 IP 3.3.3.100 |
| 转发面 | StreamPort.B 抓包计数统计 | 匹配报文数量 大于 0 个 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

DUTA：

```text
clear ip bgp *
configure terminal
interface PortA
no ip address
disable-ldp
switchport
exit
interface PortD
no ip address
no ip vrf forwarding
switchport
exit
no ip vrf vpn1
no interface loopback 0
no router ospf
no router bgp 1
no router ldp
end
```

DUTB：

```text
configure terminal
interface PortA
no ip address
disable-ldp
switchport
exit
interface PortD
no ip address
no ip vrf forwarding
switchport
exit
no ip vrf vpn1
no interface loopback 0
no router ospf
no router bgp 1
no router ldp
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
| 步骤：基线 / 等待就绪并检查 | 在 80s 内轮询，回显包含 `Full` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 30s 内轮询，回显包含 `6.6.6.6` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `BGP state = Established` |  |  |  |
| 步骤：触发 / 下发触发/恢复配置 | 命令执行成功，触发 LDP 会话重建，后续轮询等待会话恢复 OPERATIONAL |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `OPERATIONAL` |  |  |  |
| 步骤：发送 / 开启抓包 | 抓包会话启动并进入监听状态 |  |  |  |
| 步骤：观测 / 查询并校验 | 回显包含 `0% packet loss` |  |  |  |
| 步骤：触发 / 下发触发/恢复配置 | 命令已执行并触发对 3.3.3.100 的 ARP 请求；该地址无主机应答，不要求 ping 成功 |  |  |  |
| 步骤：观测 / 校验接收报文 | 匹配报文数量 大于 0 个，报文字段满足 4.4 协议报文面判据 |  |  |  |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 观测：协议状态面 / DUTA：`show ip ospf neighbor` | 在 80s 内轮询，回显包含 `Full` |  |  |  |
| 观测：表项面 / DUTA：`show ip route 6.6.6.6/32` | 在 30s 内轮询，回显包含 `6.6.6.6` |  |  |  |
| 观测：协议状态面 / DUTA：`show ip bgp neighbors` | 在 60s 内轮询，回显包含 `BGP state = Established` |  |  |  |
| 观测：协议状态面 / DUTA：`show ldp session` | 在 90s 内轮询，回显包含 `OPERATIONAL` |  |  |  |
| 观测：转发面 / DUTA：`ping vrf vpn1 -a 2.2.2.2 3.3.3.3` | 回显包含 `0% packet loss` |  |  |  |
| 观测：协议报文面 / StreamPort.B 抓包字段匹配 | 期望接收报文：ARP 报文，目标 IP 3.3.3.100 |  |  |  |
| 观测：转发面 / StreamPort.B 抓包计数统计 | 匹配报文数量 大于 0 个 |  |  |  |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
