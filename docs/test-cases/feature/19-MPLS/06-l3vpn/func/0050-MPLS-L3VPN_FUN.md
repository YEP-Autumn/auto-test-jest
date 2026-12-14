# 测试MPLS L3VPN 多跳 PING功能 (explicit-null)

## 1. 基本信息

- 用例编号：`0050`
- 用例标题：测试MPLS L3VPN 多跳 PING功能 (explicit-null)
- 所属特性 / 分组：`19-MPLS` / `MPLS配置` / `MPLS 基础`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`mpls`；测试仪端口：StreamPort.A / StreamPort.B；表项、实例或邻居数满足用例要求 |
| 软件版本 | 无 |
| License | 支持MPLS 基础相关命令 |
| 端口数量 | 至少 3 个可配置接口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
                         +--------+                   +--------+
                         |        |--PortA <=> PortA--|        |
 StreamPort.A <=> PortD--|  DUTA  |                   |  DUTB  |--PortB
                         |        |--PortC <=> PortC--|        |    |
                         +--------+                   +--------+    |
                                                                    |
                                                      +--------+    |
                              StreamPort.B <=> PortD--|  DUTC  |--PortB
                                                      +--------+
```

用例拓扑如下。执行前按对应拓扑完成设备与测试仪连线。
适用用例：0110

## 3. 预置条件

### 3.1 初始状态

- 初始状态：设备接口处于默认二层或三层状态；本文档涉及的 VLAN、VRF、协议进程、静态路由、隧道、ACL、QoS 对象均为空；测试仪端口已连接并可用，收发端口与用例拓扑中的端口对应；设备已具备 console、telnet 或 ssh 登录方式，可进入全局配置模式

## 4. 测试步骤与预期结果

### 4.1 配置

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
ip address 20.2.2.2/24
exit
interface loopback0
ip address 5.5.5.5/32
exit
router ospf
network 1.1.1.0/24 area 0
network 5.5.5.5/32 area 0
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
explicit-null
router-id 5.5.5.5
targeted-peer 7.7.7.7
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
| 表项 / 配置面 | `show running-config` | 回显包含：DUTA：执行 `ping vrf vpn1 -a 20.2.2.2 30.3.3.3`，回显应包含 ` 0% packet loss`；DUTC：执行 `ping vrf vpn1 -a 30.3.3.3 20.2.2.2`，回显应包含 ` 0% packet loss`；验证ping连通性 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

## 5. 清理

```text
clear ip bgp *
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
| `0050` | | | |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
