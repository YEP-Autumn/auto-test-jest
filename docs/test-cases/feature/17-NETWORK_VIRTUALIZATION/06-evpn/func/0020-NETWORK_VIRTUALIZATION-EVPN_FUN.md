# BGP EVPN 将远端 VRF loopback 路由发布为 VXLAN 覆盖路由

## 1. 基本信息

- 用例编号：`0020`
- 用例标题：BGP EVPN 将远端 VRF loopback 路由发布为 VXLAN 覆盖路由
- 所属特性 / 分组：`17-NETWORK_VIRTUALIZATION` / `EVPN配置`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default`；测试仪端口：StreamPort.A / StreamPort.B；表项、实例或邻居数满足用例要求 |
| 软件版本 | 无 |
| License | 支持EVPN配置相关命令 |
| 端口数量 | 至少 3 个可配置接口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
                         +--------+                   +--------+
 StreamPort.A <=> PortD--|  DUTA  |--PortA <=> PortA--|  DUTB  |--PortB
                         +--------+                   +--------+    |
                                                                    |
                                                      +--------+    |
                              StreamPort.B <=> PortD--|  DUTC  |--PortB
                                                      +--------+
```

用例拓扑如下。执行前按对应拓扑完成设备与测试仪连线。
适用用例：0020

## 3. 预置条件

### 3.1 初始状态

- 初始状态：设备接口处于默认二层或三层状态；本文档涉及的 VLAN、VRF、协议进程、静态路由、隧道、ACL、QoS 对象均为空；测试仪端口已连接并可用，收发端口与用例拓扑中的端口对应；设备已具备 console、telnet 或 ssh 登录方式，可进入全局配置模式

## 4. 测试步骤与预期结果

### 4.1 配置

```text
configure terminal
ip vrf v1
rd 1000:1
route-target both 100:1000 evpn
vxlan vni 1000
exit
interface PortA
no switchport
vxlan uplink enable
ip address 100.100.100.1/24
exit
interface PortD
no switchport
ip vrf forwarding v1
ip address 1.1.1.1/24
exit
interface loopback0
ip vrf forwarding v1
ip address 10.1.1.1/32
exit
interface loopback1
ip address 11.1.1.1/32
exit
interface nve0
source PortA
member vni 1000 associate-vrf
exit
evpn
exit
router bgp 100
neighbor 100.100.101.1 remote-as 100
address-family ipv4
neighbor 100.100.101.1 activate
exit
address-family l2vpn evpn
neighbor 100.100.101.1 activate
neighbor 100.100.101.1 send-community both
exit
address-family ipv4 vrf v1
advertise l2vpn evpn
redistribute connected
exit
exit
ip route 100.100.101.0/24 100.100.100.2
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 配置 | 下发配置 | 按 4.1 执行 | 命令均被接受 |
| 观测 | 执行 `show running-config` | `show running-config` | 见 4.4 判据 |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 表项 / 配置面 | `show running-config` | 回显包含：DUTA：执行 `show ip route vrf v1`，应包含 `10.1.1.2/32`、`overlay remote vxlan vtep` 与 `vni:1000` |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

## 5. 清理

```text
configure terminal
no ip vrf v1
no router bgp 100
no ip route 100.100.101.0/24
no evpn
no interface loopback0
no interface loopback1
no interface nve0
interface PortA
switchport
vxlan uplink disable
exit
interface PortD
switchport
exit
end
```

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 表项 / 配置面 | 见 4.4 判据 | | | |
| 恢复 / 资源面 | 见 4.4 判据 | | | |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0020` | | | |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
