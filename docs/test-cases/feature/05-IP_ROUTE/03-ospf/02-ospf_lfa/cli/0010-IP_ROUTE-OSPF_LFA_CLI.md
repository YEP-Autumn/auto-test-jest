# 配置 OSPF LFA 全局使能与接口角色后，运行配置正确写入且 L2 接口配置被拒绝

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：配置 OSPF LFA 全局使能与接口角色后，运行配置正确写入且 L2 接口配置被拒绝
- 所属特性 / 分组：`05-IP_ROUTE` / `03-ospf` / `02-ospf_lfa`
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

单设备 CLI 用例，无需额外拓扑；设备通过管理网或带内口登录。

## 3. 预置条件

### 3.1 初始状态

- 初始状态：DUT 接口处于默认二层状态；本用例涉及的 VLAN、VRF、协议进程、静态路由、ACL、QoS 对象及隧道均为空；测试仪端口（无）已按第 2 章拓扑连接；设备可通过管理网或带内口登录并进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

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

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 下发初始配置 | 按 4.1 在 DUTA 下发配置 | 所有配置命令均被接受，无错误回显 |
| 基线 | 查询并校验 | DUTA：`show running-config \| include fast-reroute` | 回显同时包含 `fast-reroute per-prefix enable` |
| 基线 | 查询并校验 | DUTA：`show ip ospf fast-reroute per-prefix` | 回显同时包含 `Area 0.0.0.0`；`Fast-reroute per-prefix`、`enabled` |
| 触发 | 下发触发/恢复配置 | DUTA：`interface PortA；ip ospf fast-reroute per-prefix candidate disable；ip ospf fast-reroute per-prefix protection disable` | 命令均被接受，设备进入下一观测状态 |
| 观测 | 查询并校验 | DUTA：`show running-config \| include fast-reroute` | 回显同时包含 `fast-reroute per-prefix enable`；`ip ospf fast-reroute per-prefix candidate disable`；`ip ospf fast-reroute per-prefix protection disable` |
| 观测 | 校验命令回显 | DUTA：`configure terminal；interface PortB；ip ospf fast-reroute per-prefix candidate disable；exit；end` | 回显包含 `This can't be configured for L2 interface` |
| 触发 | 下发触发/恢复配置 | DUTA：`router ospf；no fast-reroute per-prefix enable` | 命令均被接受，设备进入下一观测状态 |
| 观测 | 查询并校验 | DUTA：`show ip ospf fast-reroute per-prefix` | 回显同时包含 `Area 0.0.0.0`；`Fast-reroute per-prefix`、`disabled` |
| 观测 | 查询并校验 | DUTA：`show running-config \| include fast-reroute` | 回显不包含 `fast-reroute per-prefix enable` |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 表项面 | DUTA：`show running-config \| include fast-reroute` | 回显同时包含 `fast-reroute per-prefix enable` |
| 协议状态面 | DUTA：`show ip ospf fast-reroute per-prefix` | 回显同时包含 `Area 0.0.0.0`；`Fast-reroute per-prefix`、`enabled` |
| 表项面 | DUTA：`show running-config \| include fast-reroute` | 回显同时包含 `fast-reroute per-prefix enable`；`ip ospf fast-reroute per-prefix candidate disable`；`ip ospf fast-reroute per-prefix protection disable` |
| 协议状态面 | DUTA：`configure terminal；interface PortB；ip ospf fast-reroute per-prefix candidate disable；exit；end` | 回显包含 `This can't be configured for L2 interface` |
| 协议状态面 | DUTA：`show ip ospf fast-reroute per-prefix` | 回显同时包含 `Area 0.0.0.0`；`Fast-reroute per-prefix`、`disabled` |
| 表项面 | DUTA：`show running-config \| include fast-reroute` | 回显不包含 `fast-reroute per-prefix enable` |
| 计数 / 告警面 | DUTA：告警与日志检查 | 设备无新增异常告警或错误日志 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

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

- 在 DUTA 执行 `show running-config`，确认 4.1 与 4.2 中新增的配置对象均已删除，残留对象数 = 0。
- 清理命令返回成功，无 `% Invalid input`、`% Incomplete command` 等错误回显。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 步骤：基线 / 下发初始配置 | 所有配置命令均被接受，无错误回显 |  |  |  |
| 步骤：基线 / 查询并校验 | 回显同时包含 `fast-reroute per-prefix enable` |  |  |  |
| 步骤：基线 / 查询并校验 | 回显同时包含 `Area 0.0.0.0`；`Fast-reroute per-prefix`、`enabled` |  |  |  |
| 步骤：触发 / 下发触发/恢复配置 | 命令均被接受，设备进入下一观测状态 |  |  |  |
| 步骤：观测 / 查询并校验 | 回显同时包含 `fast-reroute per-prefix enable`；`ip ospf fast-reroute per-prefix candidate disable`；`ip ospf fast-reroute per-prefix protection disable` |  |  |  |
| 步骤：观测 / 校验命令回显 | 回显包含 `This can't be configured for L2 interface` |  |  |  |
| 步骤：触发 / 下发触发/恢复配置 | 命令均被接受，设备进入下一观测状态 |  |  |  |
| 步骤：观测 / 查询并校验 | 回显同时包含 `Area 0.0.0.0`；`Fast-reroute per-prefix`、`disabled` |  |  |  |
| 步骤：观测 / 查询并校验 | 回显不包含 `fast-reroute per-prefix enable` |  |  |  |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 观测：表项面 / DUTA：`show running-config \| include fast-reroute` | 回显同时包含 `fast-reroute per-prefix enable` |  |  |  |
| 观测：协议状态面 / DUTA：`show ip ospf fast-reroute per-prefix` | 回显同时包含 `Area 0.0.0.0`；`Fast-reroute per-prefix`、`enabled` |  |  |  |
| 观测：表项面 / DUTA：`show running-config \| include fast-reroute` | 回显同时包含 `fast-reroute per-prefix enable`；`ip ospf fast-reroute per-prefix candidate disable`；`ip ospf fast-reroute per-prefix protection disable` |  |  |  |
| 观测：协议状态面 / DUTA：`configure terminal；interface PortB；ip ospf fast-reroute per-prefix candidate disable；exit；end` | 回显包含 `This can't be configured for L2 interface` |  |  |  |
| 观测：协议状态面 / DUTA：`show ip ospf fast-reroute per-prefix` | 回显同时包含 `Area 0.0.0.0`；`Fast-reroute per-prefix`、`disabled` |  |  |  |
| 观测：表项面 / DUTA：`show running-config \| include fast-reroute` | 回显不包含 `fast-reroute per-prefix enable` |  |  |  |
| 观测：计数 / 告警面 / DUTA：告警与日志检查 | 设备无新增异常告警或错误日志 |  |  |  |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
