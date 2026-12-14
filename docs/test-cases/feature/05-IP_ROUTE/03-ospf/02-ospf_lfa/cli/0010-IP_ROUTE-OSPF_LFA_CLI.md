# OSPF LFA 的全局使能、接口角色配置与 L2 接口拒绝行为符合预期

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：OSPF LFA 的全局使能、接口角色配置与 L2 接口拒绝行为符合预期
- 所属特性 / 分组：`05-IP_ROUTE` / `OSPF配置` / `OSPF LFA`
- 级别：P2
- 类型：CLI

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default` |
| 软件版本 | 接受 LFA 相关命令 |
| License | 无 |
| 端口数量 | 至少 2 个可配置接口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

单设备直连执行，无需拓扑后端。

| 设备 | 接口 | 对端设备 | 对端接口 |
| --- | --- | --- | --- |
| DUTA | `PortA` | 三层接口，用于 LFA 全局与接口角色配置 |  |
| DUTA | `PortB` | 验证 L2 接口拒绝 LFA 角色命令 |  |

## 3. 预置条件

### 3.1 初始状态

- 初始状态：`PortA`、`PortB` 处于默认二层状态；无 OSPF network、Loopback 和 LFA 配置

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA（全局 LFA）：

```text
configure terminal
interface PortA
no switchport
ip address 10.0.0.1/24
ip ospf network point-to-point
exit
router ospf
network 10.0.0.0/24 area 0
fast-reroute per-prefix enable
exit
end
```

DUTA（接口角色）：

```text
configure terminal
interface PortA
ip ospf fast-reroute per-prefix candidate disable
ip ospf fast-reroute per-prefix protection disable
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 检查初始 LFA 配置 | `show running-config \| include fast-reroute` | 无输出 |
| 基线 | 检查初始 LFA 状态 | `show ip ospf fast-reroute per-prefix` | 无 OSPF 接口时不输出使能状态 |
| 配置 | 配置全局 LFA | 按 4.1 下发 | 命令均被接受 |
| 观测 | 校验全局配置 | `show running-config \| include fast-reroute` | 包含 `fast-reroute per-prefix enable` |
| 观测 | 校验 LFA 状态 | `show ip ospf fast-reroute per-prefix` | `Area 0.0.0.0`、`Fast-reroute per-prefix : enabled` |
| 配置 | 配置接口角色 | 按 4.1 下发 | 命令均被接受 |
| 观测 | 校验候选角色 | `show running-config \| include fast-reroute` | 包含 `ip ospf fast-reroute per-prefix candidate disable` |
| 观测 | 校验受保护角色 | `show running-config \| include fast-reroute` | 包含 `ip ospf fast-reroute per-prefix protection disable` |
| 观测 | L2 接口反向校验 | `interface PortB` 下配置 `ip ospf fast-reroute per-prefix candidate disable` | 返回 `% This can't be configured for L2 interface.` |
| 观测 | 确认 L2 接口未生效 | `show running-config` | 不包含该接口的 LFA 角色配置 |
| 配置 | 去使能 LFA | `router ospf` 下执行 `no fast-reroute per-prefix enable` | 命令均被接受 |
| 观测 | 校验去使能状态 | `show ip ospf fast-reroute per-prefix` | `Fast-reroute per-prefix : disabled` |
| 观测 | 校验全局配置已移除 | `show running-config \| include fast-reroute` | 不包含 `fast-reroute per-prefix enable` |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 配置 / 表项面 | `show running-config \| include fast-reroute` | 全局配置包含 `fast-reroute per-prefix enable`；接口角色包含 candidate/protection disable；去使能后不包含 enable |
| 协议状态面 | `show ip ospf fast-reroute per-prefix` | 使能后为 `Area 0.0.0.0`、`Fast-reroute per-prefix : enabled`；去使能后为 `disabled` |
| 错误回显面 | L2 接口配置 `candidate disable` | 返回 `% This can't be configured for L2 interface.`，且 `show running-config` 不包含该接口的 LFA 角色 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

## 5. 清理

DUTA：

```text
configure terminal
no router ospf
interface PortA
no ip ospf fast-reroute per-prefix candidate disable
no ip ospf fast-reroute per-prefix protection disable
no ip ospf network
no ip address
switchport
exit
end
```

清理后检查：

```text
show running-config | include fast-reroute
show running-config | include ospf
show ip ospf neighbor
```

预期：无 LFA、OSPF network、L3 地址残留；`PortA` 恢复二层。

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
