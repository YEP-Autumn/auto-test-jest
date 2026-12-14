# 支持为没有命中的报文添加外层VLAN Tag

## 1. 基本信息

- 用例编号：`0070`
- 用例标题：支持为没有命中的报文添加外层VLAN Tag
- 所属特性 / 分组：`03-ETHERNET` / `VLAN映射配置` / `802.1Q Tunneling / QinQ`
- 级别：P1
- 类型：流量

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default`；测试仪端口：StreamPort.A / StreamPort.B；表项、实例或邻居数满足用例要求 |
| 软件版本 | 无 |
| License | 支持802.1Q Tunneling / QinQ相关命令 |
| 端口数量 | 至少 2 个可配置接口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
                         +--------+
 StreamPort.A <=> PortA--|  DUTA  |--PortB <=> StreamPort.B
                         +--------+
```

用例拓扑如下。执行前按对应拓扑完成设备与测试仪连线。
适用用例：0070
内置拓扑：`LinkConstraint.one_device_topo_links_type_1`。

## 3. 预置条件

### 3.1 初始状态

- 初始状态：设备接口处于默认二层或三层状态；本文档涉及的 VLAN、VRF、协议进程、静态路由、隧道、ACL、QoS 对象均为空；测试仪端口已连接并可用，收发端口与拓扑中的 `StreamPort` 对应；设备已具备 console、telnet 或 ssh 登录方式，可进入全局配置模式

## 4. 测试步骤与预期结果

### 4.1 配置

```text
configure terminal
vlan database
vlan 2-200
exit
ethernet evc 1
dot1q mapped-vlan 200
exit
ethernet evc 2
dot1q mapped-vlan 188
exit
vlan mapping table vm
raw-vlan 10 evc 1
raw-vlan out-of-range evc 2
exit
interface PortA
switchport mode dot1q-tunnel
switchport dot1q-tunnel allowed vlan all
switchport dot1q-tunnel type flex
switchport dot1q-tunnel vlan mapping table vm
exit
interface PortB
switchport mode trunk
switchport trunk allowed vlan all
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
| 表项 / 配置面 | `show running-config` | 回显包含 `vlan database` 及本用例其他配置 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

## 5. 清理

```text
configure terminal
vlan database
no vlan 2-200
exit
interface PortA
switchport mode access
exit
interface PortB
switchport mode access
exit
no vlan mapping table vm
no ethernet evc 1
no ethernet evc 2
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
| `0070` | | | |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
