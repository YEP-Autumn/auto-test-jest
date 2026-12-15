# 通过BGP EVPN 发布 分布式vxlan三层网关的ARP表项到VRF中

## 1. 基本信息

- 用例编号：`0040`
- 用例标题：通过BGP EVPN 发布 分布式vxlan三层网关的ARP表项到VRF中
- 所属特性 / 分组：`17-NETWORK_VIRTUALIZATION` / `06-evpn`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default` |
| 软件版本 | 支持本用例特性的软件版本，且接受 4.1 中全部命令 |
| License | 支持EVPN配置相关命令 |
| 端口数量 | 至少 3 个可配置接口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
+--------+                   +--------+
|  DUTA  |--PortA <=> PortA--|  DUTB  |--PortB--+
+--------+                   +--------+         |
                                                |
+--------+                   +--------+         |
|  DUTD  |--PortA <=> PortA--|  DUTC  |--PortB--+
+--------+                   +--------+
```

| 设备 | 接口 | 对端设备 | 对端接口 |
| --- | --- | --- | --- |
| DUTA | PortA | DUTB | PortA |
| DUTB | PortB | DUTC | PortB |
| DUTD | PortA | DUTC | PortA |

## 3. 预置条件

### 3.1 初始状态

- 初始状态：DUT 接口处于默认二层状态；本用例涉及的 VLAN、VRF、协议进程、静态路由、ACL、QoS 对象及隧道均为空；测试仪端口（无）已按第 2 章拓扑连接；设备可通过管理网或带内口登录并进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
vlan database
vlan 10
exit
interface vlan 10
ip address 192.168.10.100/24
interface PortA
switchport mode trunk
switchport trunk allowed vlan add 10
end
```

DUTB：

```text
configure terminal
vlan database
vlan 10
vlan 10 overlay enable
exit
ip vrf evpn
rd 1000:1
route-target import 1000:1000 evpn
vxlan vni 1000
exit
interface PortB
no switchport
vxlan uplink enable
ip address 192.168.1.1/24
exit
interface PortA
switchport mode trunk
switchport trunk allowed vlan add 10
exit
interface vlan10
ip vrf forwarding evpn
overlay host-collect enable
ip address 192.168.10.1/24
exit
interface loopback0
ip address 10.1.1.1/32
exit
interface nve0
source loopback0
member vni 10
member vni 1000 associate-vrf
exit
overlay
vlan 10 vni 10
exit
evpn mode asymmetry
evpn
vni 10
rd 10:1
route-target both 10:10
route-target export 1000:1000
exit
exit
router bgp 100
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

DUTC：

```text
configure terminal
interface PortB
no switchport
vxlan uplink enable
ip address 192.168.1.2/24
exit
interface PortA
no switchport
vxlan uplink enable
ip address 192.168.2.1/24
exit
interface loopback0
ip address 10.2.2.2/32
exit
evpn
exit
router bgp 100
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
retain route-target all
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

DUTD：

```text
configure terminal
vlan database
vlan 10,20
vlan 10 overlay enable
vlan 20 overlay enable
exit
ip vrf evpn
rd 1000:3
route-target import 1000:1000 evpn
vxlan vni 1000
exit
interface PortA
no switchport
vxlan uplink enable
ip address 192.168.2.2/24
exit
interface PortD
switchport mode trunk
switchport trunk allowed vlan add 10,20
exit
interface vlan10
ip vrf forwarding evpn
overlay host-collect enable
ip address 192.168.10.1/24
exit
interface vlan20
ip vrf forwarding evpn
overlay host-collect enable
ip address 192.168.20.1/24
exit
interface loopback0
ip address 10.3.3.3/32
exit
interface nve0
source loopback0
member vni 10
member vni 20
member vni 1000 associate-vrf
exit
overlay
vlan 10 vni 10
vlan 20 vni 20
exit
evpn mode asymmetry
evpn
vni 10
rd 10:3
route-target both 10:10
route-target export 1000:1000
vni 20
rd 20:3
route-target both 20:20
route-target export 1000:1000
exit
exit
router bgp 100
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
| 基线 | 下发初始配置 | 按 4.1 在 DUTA、DUTB、DUTC、DUTD 下发配置 | 所有配置命令均被接受，无错误回显 |
| 基线 | 重置 BGP 会话 | DUTB：`clear bgp *` | 命令执行成功，触发 BGP 邻居重新建立，后续等待路由/表项收敛 |
| 基线 | 等待就绪并检查 | DUTA：`ping 192.168.10.1` | 在 60s 内轮询，回显包含 `0% packet loss` |
| 基线 | 等待就绪并检查 | DUTB：`show ip arp vrf evpn` | 在 30s 内轮询，回显包含 `192.168.10.100`、`DeviceARouteMac` |
| 基线 | 等待就绪并检查 | DUTD：`show ip route vrf evpn` | 在 60s 内轮询，回显包含 `B`、`192.168.10.100/32` |
| 基线 | 等待就绪并检查 | DUTD：`show mac address-table` | 回显包含 `DeviceARouteMac`、`VxLAN: 10.3.3.3->10.1.1.1 EI` |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 转发面 | DUTA：`ping 192.168.10.1` | 在 60s 内轮询，回显包含 `0% packet loss` |
| 表项面 | DUTB：`show ip arp vrf evpn` | 在 30s 内轮询，回显包含 `192.168.10.100`、`DeviceARouteMac` |
| 表项面 | DUTD：`show ip route vrf evpn` | 在 60s 内轮询，回显包含 `B`、`192.168.10.100/32` |
| 表项面 | DUTD：`show mac address-table` | 回显包含 `DeviceARouteMac`、`VxLAN: 10.3.3.3->10.1.1.1 EI` |
| 协议状态面 | DUTA、DUTB、DUTC、DUTD：按 4.1 下发配置命令 | 所有配置命令均被接受，未出现 `% Invalid input`、`% Incomplete command` 等错误回显 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

DUTA：

```text
configure terminal
vlan database
no vlan 10
exit
interface PortA
switchport mode access
end
```

DUTB：

```text
configure terminal
no router bgp 100
no evpn
no evpn mode asymmetry
no ip vrf evpn
no ip route 10.2.2.2/32
no ip route 10.3.3.3/32
no interface loopback0
no interface nve0
overlay
no vlan 10 vni
exit
vlan database
no vlan 10
exit
interface PortB
switchport
vxlan uplink disable
exit
interface PortA
switchport mode access
exit
end
```

DUTC：

```text
configure terminal
no router bgp 100
no evpn
no interface loopback0
interface PortB
switchport
vxlan uplink disable
exit
interface PortA
switchport
vxlan uplink disable
exit
no ip route 10.1.1.1/32
no ip route 10.3.3.3/32
end
```

DUTD：

```text
configure terminal
no router bgp 100
no evpn
no evpn mode asymmetry
no ip vrf evpn
no interface loopback0
no interface nve0
no ip route 10.1.1.1/32
no ip route 10.2.2.2/32
overlay
no vlan 10 vni
no vlan 20 vni
vlan database
no vlan 10,20
exit
interface PortA
switchport
vxlan uplink disable
exit
interface PortD
switchport mode access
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
| 步骤：基线 / 重置 BGP 会话 | 命令执行成功，触发 BGP 邻居重新建立，后续等待路由/表项收敛 |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `0% packet loss` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 30s 内轮询，回显包含 `192.168.10.100`、`DeviceARouteMac` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `B`、`192.168.10.100/32` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 回显包含 `DeviceARouteMac`、`VxLAN: 10.3.3.3->10.1.1.1 EI` |  |  |  |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 观测：转发面 / DUTA：`ping 192.168.10.1` | 在 60s 内轮询，回显包含 `0% packet loss` |  |  |  |
| 观测：表项面 / DUTB：`show ip arp vrf evpn` | 在 30s 内轮询，回显包含 `192.168.10.100`、`DeviceARouteMac` |  |  |  |
| 观测：表项面 / DUTD：`show ip route vrf evpn` | 在 60s 内轮询，回显包含 `B`、`192.168.10.100/32` |  |  |  |
| 观测：表项面 / DUTD：`show mac address-table` | 回显包含 `DeviceARouteMac`、`VxLAN: 10.3.3.3->10.1.1.1 EI` |  |  |  |
| 观测：协议状态面 / DUTA、DUTB、DUTC、DUTD：按 4.1 下发配置命令 | 所有配置命令均被接受，未出现 `% Invalid input`、`% Incomplete command` 等错误回显 |  |  |  |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
