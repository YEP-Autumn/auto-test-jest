# vlan range ac可以和qinq flex mode模式同时使用

## 1. 基本信息

- 用例编号：`0050`
- 用例标题：vlan range ac可以和qinq flex mode模式同时使用
- 所属特性 / 分组：`19-MPLS` / `MPLS配置` / `AC VLAN 范围`
- 级别：P1
- 类型：流量

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`mpls`；测试仪端口：StreamPort.A / StreamPort.B / StreamPort.C；表项、实例或邻居数满足用例要求 |
| 软件版本 | 无 |
| License | 支持AC VLAN 范围相关命令 |
| 端口数量 | 至少 3 个可配置接口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
                         +--------+                   +--------+
 StreamPort.A <=> PortD--|        |                   |        |
                         |  DUTA  |--PortA <=> PortA--|  DUTB  |--PortB
 StreamPort.C <=> PortB--|        |                   |        |    |
                         +--------+                   +--------+    |
                                                                    |
                                                      +--------+    |
                              StreamPort.B <=> PortD--|  DUTC  |--PortB
                                                      +--------+
```

用例拓扑如下。执行前按对应拓扑完成设备与测试仪连线。
适用用例：0050
内置拓扑：`LinkConstraint.three_devices_topo_links_type_5`、`LinkConstraint.three_devices_topo_links_type_2`。

## 3. 预置条件

### 3.1 初始状态

- 初始状态：设备接口处于默认二层或三层状态；本文档涉及的 VLAN、VRF、协议进程、静态路由、隧道、ACL、QoS 对象均为空；测试仪端口已连接并可用，收发端口与用例拓扑中的端口对应；设备已具备 console、telnet 或 ssh 登录方式，可进入全局配置模式

## 4. 测试步骤与预期结果

### 4.1 配置

```text
configure terminal
raw vlan group 1 flex-vlan 30-40,50-60
interface PortA
no switchport
label-switching
ip address 11.11.9.1/24
enable-ldp
exit
interface PortD
switchport mode dot1q-tunnel
switchport dot1q-tunnel type flex
mpls-vpls v1 flex-vlan-range-group 1
exit
interface loopback0
ip address 11.11.1.1/32
exit
mpls vpls v1 100
vpls-peer 11.11.4.4 raw
exit
router rip
network 11.11.0.0/16
exit
router ldp
router-id 11.11.1.1
targeted-peer 11.11.4.4
transport-address 11.11.1.1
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
| 表项 / 配置面 | `show running-config` | 回显包含 `raw vlan group 1 flex-vlan 30-40,50-60` 及本用例其他配置 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

## 5. 清理

```text
configure terminal
vlan database
no vlan 2-500
exit
interface PortA
switchport
disable-ldp
exit
interface PortD
no mpls-vpls v1 flex-vlan-range-group 1
switchport mode access
exit
interface PortB
switchport mode access
exit
no vlan mapping table vm
no ethernet evc 1
no ethernet evc 2
no ethernet evc 3
no ethernet evc 4
no ethernet evc 6
no raw vlan group 1
no interface loopback 0
no mpls vpls v1
no router rip
no router ldp
no raw vlan group 1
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
| `0050` | | | |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
