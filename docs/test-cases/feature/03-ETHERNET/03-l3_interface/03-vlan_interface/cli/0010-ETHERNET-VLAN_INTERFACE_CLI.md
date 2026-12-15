# VLAN 三层接口支持描述、MTU、ARP 定时器与 shutdown 恢复

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：VLAN 三层接口支持描述、MTU、ARP 定时器与 shutdown 恢复
- 所属特性 / 分组：`03-ETHERNET` / `03-l3_interface` / `03-vlan_interface`
- 级别：P1
- 类型：CLI

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default` |
| 软件版本 | 支持本用例特性的软件版本，且接受 4.1 中全部命令 |
| License | 无 |
| 端口数量 | 至少 1 个可配置接口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

单设备 CLI 用例，无需额外拓扑；设备通过管理网或带内口登录。

## 3. 预置条件

### 3.1 初始状态

- 初始状态：DUT 接口处于默认二层状态；本用例涉及的 VLAN、VRF、协议进程、静态路由、ACL、QoS 对象及隧道均为空；本用例不使用测试仪端口；设备可通过管理网或带内口登录并进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
vlan database
vlan 300
exit
interface PortA
switchport mode access
switchport access vlan 300
exit
interface vlan300
ip address 10.99.30.1/24
description VLAN_IF
mtu 1400
arp timeout 1200
arp retry-interval 2
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 下发初始配置 | 按 4.1 在 DUTA 下发配置 | 所有配置命令均被接受，无错误回显 |
| 基线 | 查询并校验 | DUTA：`show running-config interface vlan300` | 回显同时包含 `description VLAN_IF`；`mtu 1400`；`arp timeout 1200`；`arp retry-interval 2` |
| 基线 | 查询并校验 | DUTA：`show interface vlan300` | 回显同时包含 `Description: VLAN_IF`；`The maximum transmit unit (MTU) is 1400 bytes`；`ARP timeout 00:20:00`；`ARP retry interval 2s` |
| 触发 | 下发触发/恢复配置 | DUTA：`interface vlan300；shutdown` | 命令均被接受，设备进入下一观测状态 |
| 观测 | 查询并校验 | DUTA：`show interface vlan300` | 回显包含 `Interface current state: Administratively DOWN` |
| 恢复 | 下发触发/恢复配置 | DUTA：`interface vlan300；no shutdown` | 命令均被接受，设备进入下一观测状态 |
| 观测 | 等待就绪并检查 | DUTA：`show interface vlan300` | 在 10s 内轮询，回显包含 `Interface current state: UP` |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 表项面 | DUTA：`show running-config interface vlan300` | 回显同时包含 `description VLAN_IF`；`mtu 1400`；`arp timeout 1200`；`arp retry-interval 2` |
| 协议状态面 | DUTA：`show interface vlan300` | 回显同时包含 `Description: VLAN_IF`；`The maximum transmit unit (MTU) is 1400 bytes`；`ARP timeout 00:20:00`；`ARP retry interval 2s` |
| 协议状态面 | DUTA：`show interface vlan300` | 回显包含 `Interface current state: Administratively DOWN` |
| 协议状态面 | DUTA：`show interface vlan300` | 在 10s 内轮询，回显包含 `Interface current state: UP` |
| 计数 / 告警面 | DUTA：`show logging` | 执行 4.2 与 4.4 操作期间无新增 Error 级别日志或异常告警记录 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

DUTA：

```text
configure terminal
no interface vlan300
interface PortA
no switchport access vlan
switchport mode access
exit
vlan database
no vlan 300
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
| 步骤：基线 / 查询并校验 | 回显同时包含 `description VLAN_IF`；`mtu 1400`；`arp timeout 1200`；`arp retry-interval 2` |  |  |  |
| 步骤：基线 / 查询并校验 | 回显同时包含 `Description: VLAN_IF`；`The maximum transmit unit (MTU) is 1400 bytes`；`ARP timeout 00:20:00`；`ARP retry interval 2s` |  |  |  |
| 步骤：触发 / 下发触发/恢复配置 | 命令均被接受，设备进入下一观测状态 |  |  |  |
| 步骤：观测 / 查询并校验 | 回显包含 `Interface current state: Administratively DOWN` |  |  |  |
| 步骤：恢复 / 下发触发/恢复配置 | 命令均被接受，设备进入下一观测状态 |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 10s 内轮询，回显包含 `Interface current state: UP` |  |  |  |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 观测：表项面 / DUTA：`show running-config interface vlan300` | 回显同时包含 `description VLAN_IF`；`mtu 1400`；`arp timeout 1200`；`arp retry-interval 2` |  |  |  |
| 观测：协议状态面 / DUTA：`show interface vlan300` | 回显同时包含 `Description: VLAN_IF`；`The maximum transmit unit (MTU) is 1400 bytes`；`ARP timeout 00:20:00`；`ARP retry interval 2s` |  |  |  |
| 观测：协议状态面 / DUTA：`show interface vlan300` | 回显包含 `Interface current state: Administratively DOWN` |  |  |  |
| 观测：协议状态面 / DUTA：`show interface vlan300` | 在 10s 内轮询，回显包含 `Interface current state: UP` |  |  |  |
| 观测：计数 / 告警面 / DUTA：`show logging` | 执行 4.2 与 4.4 操作期间无新增 Error 级别日志或异常告警记录 |  |  |  |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
