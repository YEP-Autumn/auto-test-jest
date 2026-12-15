# 测试BGP多实例配置 VXLAN L2 EVPN

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：测试BGP多实例配置 VXLAN L2 EVPN
- 所属特性 / 分组：`05-IP_ROUTE` / `07-bgp` / `01-bgp_multiple_instance`
- 级别：P1
- 类型：流量

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default`；测试仪端口：StreamPort.A / StreamPort.B；表项、实例或邻居数满足用例要求 |
| 软件版本 | 支持本用例特性的软件版本，且接受 4.1 中全部命令 |
| License | 支持BGP多实例相关命令 |
| 端口数量 | 至少 4 个可配置接口 |
| 测试仪端口数量 | 2 个（StreamPort.A、StreamPort.B） |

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
vlan database
vlan 10
vlan 10 overlay enable
exit
interface PortA
no switchport
vxlan uplink enable
ip address 192.168.1.1/24
exit
interface PortD
switchport mode trunk
switchport trunk allowed vlan add 10
exit
interface loopback0
ip address 10.1.1.1/32
exit
interface nve0
source loopback0
member vni 10
exit
overlay
vlan 10 vni 10
exit
evpn
vni 10
rd 10:1
route-target both 10:10
exit
router bgp 100 view test1
bgp router-id 10.1.1.1
neighbor 10.2.2.2 remote-as 100
neighbor 10.2.2.2 update-source loopback0
address-family ipv4
neighbor 10.2.2.2 activate
exit-address-family
address-family l2vpn evpn
neighbor 10.2.2.2 activate
neighbor 10.2.2.2 send-community both
exit-address-family
exit
ip route 10.2.2.2/32 192.168.1.2
ip route 10.3.3.3/32 192.168.1.2
end
```

DUTB：

```text
configure terminal
vlan database
vlan 10,20
vlan 10 overlay enable
vlan 20 overlay enable
exit
ip vrf evpn
exit
interface PortA
no switchport
vxlan uplink enable
ip address 192.168.1.2/24
exit
interface PortB
no switchport
vxlan uplink enable
ip address 192.168.2.1/24
exit
interface vlan10
ip address 192.168.10.1/24
exit
interface vlan20
ip address 192.168.20.1/24
exit
interface loopback0
ip address 10.2.2.2/32
exit
interface nve0
source loopback0
member vni 10
member vni 20
exit
overlay
vlan 10 vni 10
vlan 20 vni 20
exit
evpn
vni 10
rd 10:2
route-target both 10:10
vni 20
rd 20:2
route-target both 20:20
exit
exit
router bgp 100 view test1
bgp router-id 10.2.2.2
neighbor 10.1.1.1 remote-as 100
neighbor 10.1.1.1 update-source loopback0
neighbor 10.3.3.3 remote-as 100
neighbor 10.3.3.3 update-source loopback0
address-family ipv4
neighbor 10.1.1.1 activate
neighbor 10.3.3.3 activate
exit-address-family
address-family l2vpn evpn
neighbor 10.1.1.1 activate
neighbor 10.1.1.1 route-reflector-client
neighbor 10.1.1.1 send-community both
neighbor 10.3.3.3 activate
neighbor 10.3.3.3 route-reflector-client
neighbor 10.3.3.3 send-community both
exit-address-family
exit
ip route 10.1.1.1/32 192.168.1.1
ip route 10.3.3.3/32 192.168.2.2
end
```

DUTC：

```text
configure terminal
vlan database
vlan 10,20
vlan 10 overlay enable
vlan 20 overlay enable
exit
interface PortB
no switchport
vxlan uplink enable
ip address 192.168.2.2/24
exit
interface PortD
switchport mode trunk
switchport trunk allowed vlan add 10,20
exit
interface loopback0
ip address 10.3.3.3/32
exit
interface nve0
source loopback0
member vni 10
member vni 20
exit
overlay
vlan 10 vni 10
vlan 20 vni 20
exit
evpn
vni 10
rd 10:3
route-target both 10:10
vni 20
rd 20:3
route-target both 20:20
exit
exit
router bgp 100 view test1
bgp router-id 10.3.3.3
neighbor 10.2.2.2 remote-as 100
neighbor 10.2.2.2 update-source loopback0
address-family ipv4
neighbor 10.2.2.2 activate
exit-address-family
address-family l2vpn evpn
neighbor 10.2.2.2 activate
neighbor 10.2.2.2 send-community both
exit-address-family
exit
ip route 10.1.1.1/32 192.168.2.1
ip route 10.2.2.2/32 192.168.2.1
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 下发初始配置 | 按 4.1 在 DUTA、DUTB、DUTC 下发配置 | 所有配置命令均被接受，无错误回显 |
| 基线 | 清除历史统计 | DUTB：`clear bgp view test1 *` | 命令执行成功，统计清零 |
| 基线 | 等待就绪并检查 | DUTA：`show overlay` | 回显包含 `10`、`10.2.2.2` |
| 基线 | 等待就绪并检查 | DUTA：`show overlay` | 回显包含 `10`、`10.3.3.3` |
| 发送 | 开启抓包 | StreamPort.B 开始抓包 | 抓包会话启动并进入监听状态 |
| 发送 | 发送流量 | StreamPort.A 按 4.3 参数发送报文 | 报文按 4.3 参数发送并进入统计 |
| 观测 | 校验接收报文 | StreamPort.B 抓包匹配与计数检查 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面判据 |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.3 流量参数

- 发送方式：测试仪
- 发送端口：StreamPort.A
- 接收端口：StreamPort.B
- 报文特征（含帧长）：发送报文：Ethernet 目的 MAC 00:00:00:44:55:77，源 MAC 00:00:00:44:55:66，类型 0x8100；VLAN 10，内层类型 0x0800；IPv4 100.100.100.1 → 10.10.10.100。接收匹配报文：Ethernet 目的 MAC 00:00:00:44:55:77，源 MAC 00:00:00:44:55:66；IPv4 100.100.100.1 → 10.10.10.100；帧长：显式指定字段之外按测试仪默认帧长封装
- 发送模式与速率：STEP 步进发送，发送数量 10 包
- 发送数量 / 时长：STEP 发送 10 包；接收匹配数量 = 10 个

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 表项面 | DUTA：`show overlay` | 回显包含 `10`、`10.2.2.2` |
| 表项面 | DUTA：`show overlay` | 回显包含 `10`、`10.3.3.3` |
| 协议报文面 | StreamPort.B 抓包字段匹配 | 期望接收报文：Ethernet 目的 MAC 00:00:00:44:55:77，源 MAC 00:00:00:44:55:66；IPv4 100.100.100.1 → 10.10.10.100 |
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
no evpn
no router bgp 100 view test1
no interface nve0
no interface loopback0
overlay
no vlan 10 vni
exit
vlan database
no vlan 10
exit
interface PortA
switchport
vxlan uplink disable
exit
interface PortD
switchport mode access
exit
no ip route 10.2.2.2/32
no ip route 10.3.3.3/32
end
```

DUTB：

```text
configure terminal
no ip vrf evpn
no evpn
no interface loopback0
no interface nve0
no router bgp 100 view test1
overlay
no vlan 10 vni
no vlan 20 vni
exit
vlan database
no vlan 10,20
exit
interface PortA
switchport
vxlan uplink disable
exit
interface PortB
switchport
vxlan uplink disable
exit
no ip route 10.1.1.1/32
no ip route 10.3.3.3/32
end
```

DUTC：

```text
configure terminal
no evpn
no router bgp 100 view test1
no interface loopback0
no interface nve0
overlay
no vlan 10 vni
no vlan 20 vni
exit
vlan database
no vlan 10,20
exit
interface PortB
switchport
vxlan uplink disable
exit
interface PortD
switchport mode access
exit
no ip route 10.1.1.1/32
no ip route 10.2.2.2/32
end
```

清理后检查：

- 在 DUTA、DUTB、DUTC 执行 `show running-config`，确认 4.1 与 4.2 中新增的配置对象均已删除，残留对象数 = 0。
- 清理命令返回成功，无 `% Invalid input`、`% Incomplete command` 等错误回显。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 步骤：基线 / 下发初始配置 | 所有配置命令均被接受，无错误回显 |  |  |  |
| 步骤：基线 / 清除历史统计 | 命令执行成功，统计清零 |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 回显包含 `10`、`10.2.2.2` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 回显包含 `10`、`10.3.3.3` |  |  |  |
| 步骤：发送 / 开启抓包 | 抓包会话启动并进入监听状态 |  |  |  |
| 步骤：发送 / 发送流量 | 报文按 4.3 参数发送并进入统计 |  |  |  |
| 步骤：观测 / 校验接收报文 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面判据 |  |  |  |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 观测：表项面 / DUTA：`show overlay` | 回显包含 `10`、`10.2.2.2` |  |  |  |
| 观测：表项面 / DUTA：`show overlay` | 回显包含 `10`、`10.3.3.3` |  |  |  |
| 观测：协议报文面 / StreamPort.B 抓包字段匹配 | 期望接收报文：Ethernet 目的 MAC 00:00:00:44:55:77，源 MAC 00:00:00:44:55:66；IPv4 100.100.100.1 → 10.10.10.100 |  |  |  |
| 观测：转发面 / StreamPort.B 抓包计数统计 | 匹配报文数量 = 10 个 |  |  |  |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
