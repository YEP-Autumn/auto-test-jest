# STM 支持 profile 切换与容量信息查询

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：STM 支持 profile 切换与容量信息查询
- 所属特性 / 分组：`08-DEVICE_MANAGEMENT` / `01-stm`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default` |
| 软件版本 | 支持本用例特性的软件版本，且接受 4.1 中全部命令 |
| License | 无 |
| 端口数量 | 按拓扑配置所需接口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

单设备 CLI 用例，无需额外拓扑；设备通过管理网或带内口登录。

## 3. 预置条件

### 3.1 初始状态

- 初始状态：DUT 接口处于默认二层状态；本用例涉及的 VLAN、VRF、协议进程、静态路由、ACL、QoS 对象及隧道均为空；测试仪端口（无）已按第 2 章拓扑连接；设备可通过管理网或带内口登录并进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

本用例不预置持久配置；在 4.2 中临时切换 STM profile，并在恢复阶段还原为默认 profile。

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 确认初始状态 | 检查设备接口与业务配置处于 3.1 初始状态 | 初始状态与 3.1 一致，可进入 4.1 配置 |
| 触发 | 切换 STM profile 为 layer3 | DUTA：`configure terminal；stm prefer layer3；end` | 所有配置命令均被接受，无错误回显 |
| 观测 | 查询并校验 | DUTA：`show stm prefer` | 回显同时包含 `Next profile is: layer3`；`number of unicast mac address`；`number of multicast ipv4 routes` |
| 恢复 | 还原默认 STM profile | DUTA：`configure terminal；stm prefer default；end` | 恢复命令均被接受，无错误回显 |
| 观测 | 查询并校验恢复结果 | DUTA：`show stm prefer` | 回显包含 `Next profile is: default` |
| 清理 | 清理并检查残留 | 按第 5 章执行恢复说明与清理后检查 | 无本用例残留配置 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | DUTA：`configure terminal；stm prefer layer3；end` | 所有配置命令均被接受，无错误回显 |
| 表项面 | DUTA：`show stm prefer` | 回显同时包含 `Next profile is: layer3`；`number of unicast mac address`；`number of multicast ipv4 routes` |
| 恢复 / 资源面 | DUTA：`configure terminal；stm prefer default；end` | 恢复命令均被接受，无错误回显 |
| 表项面 | DUTA：`show stm prefer` | 回显包含 `Next profile is: default` |
| 计数 / 告警面 | DUTA：告警与日志检查 | 设备无新增异常告警或错误日志 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 恢复默认 profile 后 `show stm prefer` 回显 `Next profile is: default`，无本用例残留配置（残留对象数 = 0） |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

本用例不额外下发清理命令；4.2 恢复阶段执行 `configure terminal`、`stm prefer default`、`end` 将 STM profile 还原为默认值。

清理后检查：

- 在 DUTA 执行 `show stm prefer`，确认回显包含 `Next profile is: default`。
- 在 DUTA 执行 `show running-config`，确认设备配置与 3.1 初始状态一致，无本用例残留对象。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 步骤：基线 / 确认初始状态 | 初始状态与 3.1 一致，可进入 4.1 配置 |  |  |  |
| 步骤：触发 / 切换 STM profile 为 layer3 | 所有配置命令均被接受，无错误回显 |  |  |  |
| 步骤：观测 / 查询并校验 | 回显同时包含 `Next profile is: layer3`；`number of unicast mac address`；`number of multicast ipv4 routes` |  |  |  |
| 步骤：恢复 / 还原默认 STM profile | 恢复命令均被接受，无错误回显 |  |  |  |
| 步骤：观测 / 查询并校验恢复结果 | 回显包含 `Next profile is: default` |  |  |  |
| 步骤：清理 / 清理并检查残留 | 无本用例残留配置 |  |  |  |
| 观测：协议状态面 / DUTA：`configure terminal；stm prefer layer3；end` | 所有配置命令均被接受，无错误回显 |  |  |  |
| 观测：表项面 / DUTA：`show stm prefer` | 回显同时包含 `Next profile is: layer3`；`number of unicast mac address`；`number of multicast ipv4 routes` |  |  |  |
| 观测：恢复 / 资源面 / DUTA：`configure terminal；stm prefer default；end` | 恢复命令均被接受，无错误回显 |  |  |  |
| 观测：表项面 / DUTA：`show stm prefer` | 回显包含 `Next profile is: default` |  |  |  |
| 观测：计数 / 告警面 / DUTA：告警与日志检查 | 设备无新增异常告警或错误日志 |  |  |  |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 恢复默认 profile 后 `show stm prefer` 回显 `Next profile is: default`，无本用例残留配置（残留对象数 = 0） |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
