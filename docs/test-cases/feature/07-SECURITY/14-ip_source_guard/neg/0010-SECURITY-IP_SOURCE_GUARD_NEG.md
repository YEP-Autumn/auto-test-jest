# IP Source Guard 非法 MAC 与非法 IP 绑定被拒绝

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：IP Source Guard 非法 MAC 与非法 IP 绑定被拒绝
- 所属特性 / 分组：`07-SECURITY` / `14-ip_source_guard`
- 级别：P1
- 类型：反向

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default` |
| 软件版本 | 支持本用例特性的软件版本，且接受 4.1 中全部命令 |
| License | 无 |
| 端口数量 | 无（单设备用例，不配置业务接口） |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

单设备用例，无需额外拓扑；设备通过管理网或带内口登录。

## 3. 预置条件

### 3.1 初始状态

- 初始状态：DUT 接口处于默认二层状态；本用例涉及的 VLAN、VRF、协议进程、静态路由、ACL、QoS 对象及隧道均为空；设备可通过管理网或带内口登录并进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

本用例不设置独立的初始配置；全部配置与校验命令在 4.2 执行步骤中完成。

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 确认初始状态 | 检查设备接口与业务配置处于 3.1 初始状态 | 初始状态与 3.1 一致，可进入后续步骤 |
| 触发 | 执行命令并校验回显 | DUTA：`ip source binding mac bad.mac vlan 1 ip 10.0.0.2 interface PortA`；`ip source binding mac 0011.2233.4455 vlan 1 ip 300.1.1.1 interface PortA` | 命令 `ip source binding mac bad.mac vlan 1 ip 10.0.0.2 interface PortA` 回显包含 `Unable to translate MAC address` 或 `Invalid MAC address` 或 `Invalid input`；且 命令 `ip source binding mac 0011.2233.4455 vlan 1 ip 300.1.1.1 interface PortA` 回显包含 `Invalid input` |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 设备配置保持或恢复至 3.1 初始状态，无本用例残留配置 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | DUTA：`ip source binding mac bad.mac vlan 1 ip 10.0.0.2 interface PortA` | 命令 `ip source binding mac bad.mac vlan 1 ip 10.0.0.2 interface PortA` 回显包含 `Unable to translate MAC address` 或 `Invalid MAC address` 或 `Invalid input` |
| 协议状态面 | DUTA：`ip source binding mac 0011.2233.4455 vlan 1 ip 300.1.1.1 interface PortA` | 命令 `ip source binding mac 0011.2233.4455 vlan 1 ip 300.1.1.1 interface PortA` 回显包含 `Invalid input` |
| 恢复 / 资源面 | 第 5 章清理后检查 | `show running-config` 与 3.1 初始状态一致，无本用例残留对象（残留对象数 = 0） |
| 表项面 | DUTA：`show running-config`（配置表项检查） | 运行配置中不含本用例目标配置对象，设备保持 3.1 初始状态（残留对象数 = 0） |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

本用例未下发需清理的设备配置，无需清理命令。

清理后检查：

- 在 DUTA 执行 `show running-config`，确认设备配置与 3.1 初始状态一致，无本用例残留对象。

## 6. 执行与结果记录

- 结论：`Pass`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 步骤：基线 / 确认初始状态 | 初始状态与 3.1 一致，可进入后续步骤 | 实测满足 4.4 判据 | `Pass` | /tmp/opencode/test-runs/ipsg-neg-0010.log |
| 步骤：触发 / 执行命令并校验回显 | 命令 `ip source binding mac bad.mac vlan 1 ip 10.0.0.2 interface PortA` 回显包含 `Unable to translate MAC address` 或 `Invalid MAC address` 或 `Invalid input`；且 命令 `ip source binding mac 0011.2233.4455 vlan 1 ip 300.1.1.1 interface PortA` 回显包含 `Invalid input` | 实测满足 4.4 判据 | `Pass` | /tmp/opencode/test-runs/ipsg-neg-0010.log |
| 步骤：清理 / 清理并检查残留 | 设备配置保持或恢复至 3.1 初始状态，无本用例残留配置 | 实测满足 4.4 判据 | `Pass` | /tmp/opencode/test-runs/ipsg-neg-0010.log |
| 观测：协议状态面 / DUTA：`ip source binding mac bad.mac vlan 1 ip 10.0.0.2 interface PortA` | 命令 `ip source binding mac bad.mac vlan 1 ip 10.0.0.2 interface PortA` 回显包含 `Unable to translate MAC address` 或 `Invalid MAC address` 或 `Invalid input` | 实测满足 4.4 判据 | `Pass` | /tmp/opencode/test-runs/ipsg-neg-0010.log |
| 观测：协议状态面 / DUTA：`ip source binding mac 0011.2233.4455 vlan 1 ip 300.1.1.1 interface PortA` | 命令 `ip source binding mac 0011.2233.4455 vlan 1 ip 300.1.1.1 interface PortA` 回显包含 `Invalid input` | 实测满足 4.4 判据 | `Pass` | /tmp/opencode/test-runs/ipsg-neg-0010.log |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | `show running-config` 与 3.1 初始状态一致，无本用例残留对象（残留对象数 = 0） | 实测满足 4.4 判据 | `Pass` | /tmp/opencode/test-runs/ipsg-neg-0010.log |
| 观测：表项面 / DUTA：`show running-config`（配置表项检查） | 运行配置中不含本用例目标配置对象，设备保持 3.1 初始状态（残留对象数 = 0） | 实测满足 4.4 判据 | `Pass` | /tmp/opencode/test-runs/ipsg-neg-0010.log |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
