# 非法 Voice OUI 与第二个 Voice VLAN 被拒绝

## 1. 基本信息

- 用例编号：`0020`
- 用例标题：非法 Voice OUI 与第二个 Voice VLAN 被拒绝
- 所属特性 / 分组：`03-ETHERNET` / `07-voice_vlan`
- 级别：P1
- 类型：反向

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

本用例不修改设备初始配置。

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 确认初始状态 | 检查设备接口与业务配置处于 3.1 初始状态 | 初始状态与 3.1 一致，可进入 4.1 配置 |
| 观测 | 执行命令并校验回显 | DUTA：`configure terminal；vlan database；vlan 100；exit；voice vlan 100；voice vlan mac-address zzzz.zzzz.zzzz FFFF.FF00.0000 description bad；voice vlan 999；no voice vlan；vlan database；no vlan 100；exit；end` | 非法 OUI `zzzz.zzzz.zzzz` 回显包含 `Invalid MAC address`；第二个 `voice vlan 999` 回显包含 `Only one voice VLAN` |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | DUTA：`configure terminal；vlan database；vlan 100；exit；voice vlan 100；voice vlan mac-address zzzz.zzzz.zzzz FFFF.FF00.0000 description bad；voice vlan 999；no voice vlan；vlan database；no vlan 100；exit；end` | 非法 OUI `zzzz.zzzz.zzzz` 回显包含 `Invalid MAC address`；第二个 `voice vlan 999` 回显包含 `Only one voice VLAN` |
| 表项面 | DUTA：`show running-config` | 设备当前配置与表项保持 3.1 初始状态，无本用例残留对象 |
| 计数 / 告警面 | DUTA：`show logging` | 执行 4.2 与 4.4 操作期间无新增 Error 级别日志或异常告警记录 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

本用例在 4.2 命令校验步骤中已撤销同步骤创建的临时配置或状态，无需额外清理命令。

清理后检查：

- 执行 `show running-config`，确认设备配置与 3.1 初始状态一致，无本用例残留对象。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 步骤：基线 / 确认初始状态 | 初始状态与 3.1 一致，可进入 4.1 配置 |  |  |  |
| 步骤：观测 / 执行命令并校验回显 | 非法 OUI `zzzz.zzzz.zzzz` 回显包含 `Invalid MAC address`；第二个 `voice vlan 999` 回显包含 `Only one voice VLAN` |  |  |  |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 观测：协议状态面 / DUTA：`configure terminal；vlan database；vlan 100；exit；voice vlan 100；voice vlan mac-address zzzz.zzzz.zzzz FFFF.FF00.0000 description bad；voice vlan 999；no voice vlan；vlan database；no vlan 100；exit；end` | 非法 OUI `zzzz.zzzz.zzzz` 回显包含 `Invalid MAC address`；第二个 `voice vlan 999` 回显包含 `Only one voice VLAN` |  |  |  |
| 观测：表项面 / DUTA：`show running-config` | 设备当前配置与表项保持 3.1 初始状态，无本用例残留对象 |  |  |  |
| 观测：计数 / 告警面 / DUTA：`show logging` | 执行 4.2 与 4.4 操作期间无新增 Error 级别日志或异常告警记录 |  |  |  |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
