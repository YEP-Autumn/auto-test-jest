# 一个接口只能配置一个mpls vlan range ac 等 3 个子用例

## 1. 基本信息

- 用例编号：`0010.1`、`0010.2`、`0010.3`
- 用例标题：一个接口只能配置一个mpls vlan range ac 等 3 个子用例
- 所属特性 / 分组：`19-MPLS` / `MPLS配置` / `AC VLAN 范围`
- 级别：P1
- 类型：反向

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`mpls`；测试仪端口：StreamPort.A / StreamPort.B / StreamPort.C；表项、实例或邻居数满足用例要求 |
| 软件版本 | 无 |
| License | 支持AC VLAN 范围相关命令 |
| 端口数量 | 至少 3 个可配置接口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

用例拓扑如下。执行前按对应拓扑完成设备与测试仪连线。

## 3. 预置条件

### 3.1 初始状态

- 初始状态：设备接口处于默认二层或三层状态；本文档涉及的 VLAN、VRF、协议进程、静态路由、隧道、ACL、QoS 对象均为空；测试仪端口已连接并可用，收发端口与拓扑中的 `StreamPort` 对应；设备已具备 console、telnet 或 ssh 登录方式，可进入全局配置模式

## 4. 测试步骤与预期结果

### 4.1 配置

```text
configure terminal
raw vlan group 1 flex-vlan 10-20
raw vlan group 2 flex-vlan 20-30
interface PortA
switchport mode trunk
mpls-vpls v1 flex-vlan-range-group 1
# ---
end
# ---
configure terminal
interface PortA
no mpls-vpls v1 flex-vlan-range-group 1
switchport mode access
exit
no raw vlan group 1
no raw vlan group 2
end
# ---
configure terminal
raw vlan group 1 flex-vlan 10-20
raw vlan group 2 flex-vlan 20-30
ethernet evc 1
dot1q mapped-vlan 100
exit
vlan mapping table vm1
raw-vlan group 1 evc 1
exit
interface PortA
switchport mode dot1q-tunnel
switchport dot1q-tunnel type flex
switchport dot1q-tunnel vlan mapping table vm1
# ---
no switchport dot1q-tunnel vlan mapping table
# ---
mpls-vpls v1 flex-vlan-range-group 2
# ---
end
# ---
configure terminal
interface PortA
no mpls-vpls v1 flex-vlan-range-group 2
switchport mode access
exit
no vlan mapping table vm1
no ethernet evc 1
no raw vlan group 1
no raw vlan group 2
end
# ---
configure terminal
raw vlan group 1 flex-vlan 10-20
raw vlan group 2 flex-vlan 20-30
ethernet evc 1
dot1q mapped-vlan 100
exit
vlan mapping table vm1
exit
interface PortA
switchport mode dot1q-tunnel
switchport dot1q-tunnel type flex
switchport dot1q-tunnel vlan mapping table vm1
mpls-vpls v1 flex-vlan-range-group 1
end
# ---
configure terminal
vlan mapping table vm1
# ---
end
# ---
configure terminal
interface PortA
no mpls-vpls v1 flex-vlan-range-group 1
switchport mode access
exit
no vlan mapping table vm1
no ethernet evc 1
no raw vlan group 1
no raw vlan group 2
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
| 表项 / 配置面 | `show running-config` | 回显包含 `raw vlan group 1 flex-vlan 10-20` 及本用例其他配置 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

## 5. 清理

各子用例的清理命令见第 4 节对应小节。用例执行完毕后，按设备执行以下检查，确认本文档新增对象均已删除。

```text
show running-config
show mpls
show ldp session
show ip route
```

清理顺序：业务路由 → 接口、隧道与 loopback → 协议进程 → VRF → 接口回二层。清理完成后重新执行上述命令，确认无本文档对象残留。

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
| `0010.1`、`0010.2`、`0010.3` | | | |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
