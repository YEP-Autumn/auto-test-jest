# 支持在开启了vlan-translate功能的接口上配置vlan 类型mpls-vpws ac

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：支持在开启了vlan-translate功能的接口上配置vlan 类型mpls-vpws ac
- 所属特性 / 分组：`19-MPLS` / `MPLS配置` / `MPLS 与 VLAN 映射`
- 级别：P1
- 类型：流量

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`mpls`；表项、实例或邻居数满足用例要求 |
| 软件版本 | 无 |
| License | 支持MPLS 与 VLAN 映射相关命令 |
| 端口数量 | 至少 3 个可配置接口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
                         +--------+
 StreamPort.A <=> PortD--|        |                    +--------+
                         |  DUTA  | --PortA <=> PortA--|  DUTB  |--PortD <=> StreamPort.B
 StreamPort.C <=> PortB--|        |                    +--------+
                         +--------+
```

用例拓扑如下。执行前按对应拓扑完成设备与测试仪连线。
适用用例：0010

## 3. 预置条件

### 3.1 初始状态

- 初始状态：设备接口处于默认二层或三层状态；本文档涉及的 VLAN、VRF、协议进程、静态路由、隧道、ACL、QoS 对象均为空；设备已具备 console、telnet 或 ssh 登录方式，可进入全局配置模式

## 4. 测试步骤与预期结果

### 4.1 配置

```text
configure terminal
interface PortA
no switchport
label-switching
ip address 8.8.8.1/24
enable-ldp
exit
interface PortD
switchport mode trunk
mpls-l2-circuit t1 vlan 2
exit
interface loopback0
ip address 192.168.10.10/32
exit
router rip
network 0.0.0.0/0
exit
router ldp
router-id 192.168.10.10
targeted-peer 192.168.11.10
exit
mpls l2-circuit t1 200 192.168.11.10 raw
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
| 表项 / 配置面 | `show running-config` | 回显包含：DUTB：执行 `show mpls l2-circuit`，回显应匹配正则 `/t1.*?200 /`；DUTB：执行 `show mpls vc-table`，回显应匹配正则 `/200.*?192.168.10.10.*?Active/`；StreamPort.A 发送vlan tag 2的报文, StreamPort.B 可以收到；StreamPort.A 发送vlan tag 123的报文, StreamPort.C 可以收到vlan tag为333的报文；StreamPort.A 发送vlan tag 100 200 的报文, StreamPort.C 可以收到vlan tag为100 444的报文；(删除其中任意一个'mpls或vlan-translate'不会影响另一个的功能) |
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
no mpls-l2-circuit t1
switchport mode access
exit
interface PortB
switchport mode access
exit
no vlan mapping table vm
no ethernet evc 1
no ethernet evc 2
no interface loopback 0
no router rip
no router ldp
no mpls l2-circuit t1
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
| `0010` | | | |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
