# 删除 IPv6 prefix-list 后配置与查询同步清除

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：删除 IPv6 prefix-list 后配置与查询同步清除
- 所属特性 / 分组：`13-IPV6_ROUTE` / `04-ipv6_prefix_list`
- 级别：P1
- 类型：CLI

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default` |
| 软件版本 | 支持本用例特性的软件版本，且接受 4.1 中全部命令 |
| License | 无 |
| 端口数量 | 无（单设备 CLI 用例，不配置业务接口） |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

单设备 CLI 用例，无需额外拓扑；设备通过管理网或带内口登录。

## 3. 预置条件

### 3.1 初始状态

- 初始状态：DUT 接口处于默认二层状态；本用例涉及的 VLAN、VRF、协议进程、静态路由、ACL、QoS 对象及隧道均为空；设备可通过管理网或带内口登录并进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
ipv6 prefix-list p7 permit 2001:db8::/32
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 下发初始配置 | 按 4.1 在 DUTA 下发配置 | 所有配置命令均被接受，无错误回显 |
| 基线 | 查询并校验 | DUTA：`show running-config \| include prefix-list` | 回显同时包含 `ipv6 prefix-list p7` |
| 触发 | 下发触发/恢复配置 | DUTA：`no ipv6 prefix-list p7` | 配置命令均执行成功，无错误回显 |
| 观测 | 查询并校验 | DUTA：`show running-config \| include prefix-list` | 回显不包含 `ipv6 prefix-list p7` |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 设备配置保持或恢复至 3.1 初始状态，无本用例残留配置 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | DUTA：按 4.1/4.2 执行配置命令 | 配置命令逐条执行成功，未出现 `% Invalid input`、`% Incomplete command` 等错误回显 |
| 表项面 | DUTA：`show running-config \| include prefix-list` | 回显同时包含 `ipv6 prefix-list p7` |
| 协议状态面 | DUTA：4.2 中触发配置命令 | 触发配置命令逐条执行成功，未出现 `% Invalid input`、`% Incomplete command` 等错误回显 |
| 表项面 | DUTA：`show running-config \| include prefix-list` | 回显不包含 `ipv6 prefix-list p7` |
| 恢复 / 资源面 | 第 5 章清理后检查 | `show running-config` 与 3.1 初始状态一致，无本用例残留对象（残留对象数 = 0） |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

本用例在 4.2 执行步骤中已恢复设备配置（相关删除/恢复命令见 4.2），无需额外清理命令。

清理后检查：

- 在 DUTA 执行 `show running-config`，确认 4.2 中新增并在后续步骤删除的配置对象均已移除，残留对象数 = 0。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 步骤：基线 / 下发初始配置 | 所有配置命令均被接受，无错误回显 |  |  |  |
| 步骤：基线 / 查询并校验 | 回显同时包含 `ipv6 prefix-list p7` |  |  |  |
| 步骤：触发 / 下发触发/恢复配置 | 配置命令均执行成功，无错误回显 |  |  |  |
| 步骤：观测 / 查询并校验 | 回显不包含 `ipv6 prefix-list p7` |  |  |  |
| 步骤：清理 / 清理并检查残留 | 设备配置保持或恢复至 3.1 初始状态，无本用例残留配置 |  |  |  |
| 观测：协议状态面 / DUTA：按 4.1/4.2 执行配置命令 | 配置命令逐条执行成功，未出现 `% Invalid input`、`% Incomplete command` 等错误回显 |  |  |  |
| 观测：表项面 / DUTA：`show running-config \| include prefix-list` | 回显同时包含 `ipv6 prefix-list p7` |  |  |  |
| 观测：协议状态面 / DUTA：4.2 中触发配置命令 | 触发配置命令逐条执行成功，未出现 `% Invalid input`、`% Incomplete command` 等错误回显 |  |  |  |
| 观测：表项面 / DUTA：`show running-config \| include prefix-list` | 回显不包含 `ipv6 prefix-list p7` |  |  |  |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | `show running-config` 与 3.1 初始状态一致，无本用例残留对象（残留对象数 = 0） |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
