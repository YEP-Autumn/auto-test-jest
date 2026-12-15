# Telnet 服务使能后运行配置包含 service telnet enable

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：Telnet 服务使能后运行配置包含 service telnet enable
- 所属特性 / 分组：`02-BASIC` / `07-telnet`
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

DUTA：

```text
configure terminal
service telnet enable
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 记录执行前状态 | DUTA：`show running-config \| include service telnet` | 命令执行成功，记录执行前是否存在 `service telnet enable`，作为恢复基线 |
| 基线 | 下发初始配置 | 按 4.1 在 DUTA 下发配置 | 所有配置命令均被接受，无错误回显 |
| 基线 | 查询并校验 | DUTA：`show running-config \| include telnet` | 回显包含 `service telnet enable` |
| 恢复 | 按需恢复初始状态并校验残留 | DUTA：执行前不存在 `service telnet enable` 时，执行 `configure terminal；service telnet disable；end`，随后执行 `show running-config \| include service telnet` | 执行前不存在时，回显不包含 `service telnet enable`；执行前已存在时保持基线不变 |
| 清理 | 清理并检查残留 | 按第 5 章执行恢复说明与清理后检查 | 无本用例残留配置 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 表项面 | DUTA：`show running-config \| include service telnet` | 命令执行成功并记录执行前是否存在 `service telnet enable` |
| 表项面 | DUTA：`show running-config \| include telnet` | 回显包含 `service telnet enable` |
| 恢复 / 资源面 | DUTA：按条件执行 `service telnet disable` 后查询 `show running-config \| include service telnet` | 执行前不存在 `service telnet enable` 时，回显不包含 `service telnet enable`；执行前已存在时保持 `service telnet enable` |
| 协议状态面 | DUTA：CLI 命令执行检查 | 所有查询与配置命令均执行成功，未出现 `% Invalid input`、`% Incomplete command` 等错误回显 |
| 计数 / 告警面 | DUTA：告警与日志检查 | 设备无新增异常告警或错误日志 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 清理与恢复后 `show running-config` 回显与 3.1 初始状态一致，无本用例残留对象（残留对象数 = 0） |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

本用例按执行前状态恢复，不固定下发清理命令：执行前 `show running-config \| include service telnet` 已包含 `service telnet enable` 时保持启用，不下发恢复命令；执行前不包含时，在 DUTA 执行：

```text
configure terminal
service telnet disable
end
```

清理后检查：

- 在 DUTA 执行 `show running-config \| include service telnet`，确认回显不包含 `service telnet enable`；执行前已使能时确认回显仍包含 `service telnet enable`。
- 恢复命令返回成功，无 `% Invalid input`、`% Incomplete command` 等错误回显。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 步骤：基线 / 记录执行前状态 | 命令执行成功，记录执行前是否存在 `service telnet enable`，作为恢复基线 |  |  |  |
| 步骤：基线 / 下发初始配置 | 所有配置命令均被接受，无错误回显 |  |  |  |
| 步骤：基线 / 查询并校验 | 回显包含 `service telnet enable` |  |  |  |
| 步骤：恢复 / 按需恢复初始状态并校验残留 | 执行前不存在时，回显不包含 `service telnet enable`；执行前已存在时保持基线不变 |  |  |  |
| 步骤：清理 / 清理并检查残留 | 无本用例残留配置 |  |  |  |
| 观测：表项面 / DUTA：`show running-config \| include service telnet` | 命令执行成功并记录执行前是否存在 `service telnet enable` |  |  |  |
| 观测：表项面 / DUTA：`show running-config \| include telnet` | 回显包含 `service telnet enable` |  |  |  |
| 观测：恢复 / 资源面 / DUTA：按条件执行 `service telnet disable` 后查询 `show running-config \| include service telnet` | 执行前不存在 `service telnet enable` 时，回显不包含 `service telnet enable`；执行前已存在时保持 `service telnet enable` |  |  |  |
| 观测：协议状态面 / DUTA：CLI 命令执行检查 | 所有查询与配置命令均执行成功，未出现 `% Invalid input`、`% Incomplete command` 等错误回显 |  |  |  |
| 观测：计数 / 告警面 / DUTA：告警与日志检查 | 设备无新增异常告警或错误日志 |  |  |  |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理与恢复后 `show running-config` 回显与 3.1 初始状态一致，无本用例残留对象（残留对象数 = 0） |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
