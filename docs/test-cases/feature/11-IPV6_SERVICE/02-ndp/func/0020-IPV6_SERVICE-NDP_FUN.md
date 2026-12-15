# NDP 支持 RA 间隔、生命周期、前缀与可达时间配置

## 1. 基本信息

- 用例编号：`0020`
- 用例标题：NDP 支持 RA 间隔、生命周期、前缀与可达时间配置
- 所属特性 / 分组：`11-IPV6_SERVICE` / `02-ndp`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default` |
| 软件版本 | 支持本用例特性的软件版本，且接受 4.1 中全部命令 |
| License | 无 |
| 端口数量 | 至少 1 个可配置接口（DUTA） |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

单设备用例，无需额外拓扑；设备通过管理网或带内口登录。

## 3. 预置条件

### 3.1 初始状态

- 初始状态：DUT 接口处于默认二层状态；本用例涉及的 VLAN、VRF、协议进程、静态路由、ACL、QoS 对象及隧道均为空；设备可通过管理网或带内口登录并进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
ipv6 enable
interface PortA
no switchport
ipv6 address 3000::1/64
ipv6 nd ra interval 30
ipv6 nd ra lifetime 1800
ipv6 nd prefix 3000::/64
ipv6 nd reachable-time 600
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 下发初始配置 | 按 4.1 在 DUTA 下发配置 | 所有配置命令均被接受，无错误回显 |
| 基线 | 查询并校验 | DUTA：`show running-config interface PortA` | 回显同时包含 `ipv6 nd ra interval 30`；`ipv6 nd ra lifetime 1800`；`ipv6 nd reachable-time 600`；`ipv6 nd prefix 3000::/64` |
| 基线 | 查询并校验 | DUTA：`show ipv6 interface PortA` | 回显同时包含 `ND advertised reachable time is 600 milliseconds`；`ND router advertisements max interval: 30 secs`；`ND router advertisements live for 1800 seconds` |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | DUTA：按 4.1/4.2 执行配置命令 | 配置命令逐条执行成功，未出现 `% Invalid input`、`% Incomplete command` 等错误回显 |
| 表项面 | DUTA：`show running-config interface PortA` | 回显同时包含 `ipv6 nd ra interval 30`；`ipv6 nd ra lifetime 1800`；`ipv6 nd reachable-time 600`；`ipv6 nd prefix 3000::/64` |
| 表项面 | DUTA：`show ipv6 interface PortA` | 回显同时包含 `ND advertised reachable time is 600 milliseconds`；`ND router advertisements max interval: 30 secs`；`ND router advertisements live for 1800 seconds` |
| 恢复 / 资源面 | 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 中不含本用例新增配置对象（残留对象数 = 0） |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

DUTA：

```text
configure terminal
interface PortA
no ipv6 nd prefix 3000::/64
no ipv6 nd ra lifetime
no ipv6 nd ra interval
no ipv6 nd reachable-time
no ipv6 address 3000::1/64
switchport
no ipv6 enable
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
| 步骤：基线 / 查询并校验 | 回显同时包含 `ipv6 nd ra interval 30`；`ipv6 nd ra lifetime 1800`；`ipv6 nd reachable-time 600`；`ipv6 nd prefix 3000::/64` |  |  |  |
| 步骤：基线 / 查询并校验 | 回显同时包含 `ND advertised reachable time is 600 milliseconds`；`ND router advertisements max interval: 30 secs`；`ND router advertisements live for 1800 seconds` |  |  |  |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 观测：协议状态面 / DUTA：按 4.1/4.2 执行配置命令 | 配置命令逐条执行成功，未出现 `% Invalid input`、`% Incomplete command` 等错误回显 |  |  |  |
| 观测：表项面 / DUTA：`show running-config interface PortA` | 回显同时包含 `ipv6 nd ra interval 30`；`ipv6 nd ra lifetime 1800`；`ipv6 nd reachable-time 600`；`ipv6 nd prefix 3000::/64` |  |  |  |
| 观测：表项面 / DUTA：`show ipv6 interface PortA` | 回显同时包含 `ND advertised reachable time is 600 milliseconds`；`ND router advertisements max interval: 30 secs`；`ND router advertisements live for 1800 seconds` |  |  |  |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 中不含本用例新增配置对象（残留对象数 = 0） |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
