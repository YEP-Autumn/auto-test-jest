# 含 log 的 ACL 规则可配置并能在 show running-config 显示

## 1. 基本信息

- 用例编号：`0020`
- 用例标题：含 log 的 ACL 规则可配置并能在 show running-config 显示
- 所属特性 / 分组：`07-SECURITY` / `04-access_control_list`
- 级别：P1
- 类型：CLI

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default`；支持 ACL `log` 关键字与 ACL log 表项管理；当前固件存在已知缺陷：删除含 `log` 规则的 ACL 后可能不释放 log 表项（上限 128），子用例 0020.2 需在独立 DUT 上复测 |
| 软件版本 | 支持本用例特性的软件版本，且接受 4.1 中全部命令 |
| License | 支持访问控制列表配置命令 |
| 端口数量 | 无（单设备 CLI，无需业务接口） |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

单设备 CLI 用例，无需额外拓扑；设备通过管理网或带内口登录。

## 3. 预置条件

### 3.1 初始状态

- 初始状态：DUTA 接口处于默认二层状态；VLAN、VRF、协议进程、静态路由和隧道为空；设备中不存在 `ACL_LOG_FUNC` 及 `ACL_LEAK_1` 至 `ACL_LEAK_140` 等本用例使用的 ACL；ACL log 表项未被历史配置占满；子用例 0020.2 需在独立 DUT 或重启释放 log 表项后执行，避免泄漏污染子用例 0020.1；设备可通过管理网或带内口登录并进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

本用例通过 4.2 中的分步命令完成配置、查询与清理，不另设独立初始配置。

子用例 0020.1 的操作命令如下：

```text
end
configure terminal
no ip access-list ACL_LOG_FUNC
ip access-list ACL_LOG_FUNC
10 permit tcp any any log
end
show running-config
configure terminal
no ip access-list ACL_LOG_FUNC
end
```

子用例 0020.2 对序号 1 至 140 的 ACL 重复执行创建含 `log` 规则的 ACL 并删除，单次循环（以序号 1 为例）命令如下：

```text
end
configure terminal
ip access-list ACL_LEAK_1
10 permit tcp any any log
end
configure terminal
no ip access-list ACL_LEAK_1
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 确认初始状态 | 检查设备不存在 ACL_LOG_FUNC 与 ACL_LEAK_1 至 ACL_LEAK_140，ACL log 表项可用 | 初始状态与 3.1 一致，可下发 log 规则 |
| 触发 | 子用例 0020.1：配置并查询含 log 的 ACL 规则 | DUTA：按 4.1 子用例 0020.1 删除残留后创建 ACL_LOG_FUNC 并下发 `10 permit tcp any any log`，执行 `show running-config`，随后执行 `no ip access-list ACL_LOG_FUNC` | 命令被接受且回显不包含 `acl log entry is full`；`show running-config` 回显包含 `10 permit tcp any any log`；若回显出现 `acl log entry is full` 则本子用例判 `Fail`，清理泄漏后复测 |
| 触发 | 子用例 0020.2：重复创建并删除含 log 的 ACL | DUTA：按 4.1 子用例 0020.2 对序号 1 至 140 依次创建 ACL_LEAK 系列 ACL 并下发 `10 permit tcp any any log`，每次创建后立即执行 `no ip access-list` 删除本次 ACL | 每次创建与删除均成功；若某次回显出现 `acl log entry is full` 或 `%` 错误则记录失败序号并终止循环 |
| 观测 | 子用例 0020.2：确认 log 表项释放 | 统计连续 140 次创建与删除结果，检查失败序号 | 全部 140 次均成功（失败序号 = -1），未出现 ACL log 表项耗尽；当前固件已知缺陷下该子用例预期为 `Blocked`，需独立 DUT 复测 |
| 清理 | 清理并检查残留 | 按第 5 章确认 ACL_LOG_FUNC 及 ACL_LEAK 系列 ACL 已删除 | 清理后 `show running-config` 与 `show access-list` 中无本用例残留 ACL，log 表项无残留占用；若发生泄漏按已知缺陷记录并复测 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | DUTA：下发 `10 permit tcp any any log` 后检查命令回显 | 命令被接受；回显不包含 `acl log entry is full`，且不含 `%` 开头的错误信息；命中耗尽时子用例 0020.1 判 `Fail` |
| 表项面 | DUTA：`show running-config` 与 `show access-list` | `show running-config` 回显包含 `10 permit tcp any any log`；删除 ACL_LOG_FUNC 后运行配置与 `show access-list` 不再包含该 ACL |
| 计数 / 告警面 | DUTA：子用例 0020.2 连续 140 次创建与删除含 log 规则 ACL | 140 次均未出现 `acl log entry is full` 或 `%` 错误，失败序号 = -1；删除 ACL 后 log 表项释放（无 `acl log entry is full` 回显） |
| 恢复 / 资源面 | 第 5 章清理后检查 | `show running-config` 与 `show access-list` 中不含 ACL_LOG_FUNC、ACL_LEAK_1 至 ACL_LEAK_140，残留对象数 = 0；若删除后 log 表项仍被占用，子用例 0020.2 结论记为 `Blocked` |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。
- 已知缺陷：当前固件删除含 `log` 规则的 ACL 后可能不释放 log 表项（上限 128），子用例 0020.2 需独立 DUT 复测；资源未释放时结论记为 `Blocked`，不得污染同设备上的子用例 0020.1。

## 5. 清理

子用例 0020.1 已在 4.2 中执行 `no ip access-list ACL_LOG_FUNC` 删除 ACL；子用例 0020.2 在每次循环中均已执行 `no ip access-list ACL_LEAK_N` 删除本次创建的 ACL（N 为实际执行的序号，范围 1 至 140），用例未设置独立的批量清理配置。

若循环中途失败导致残留，按实际已创建的最大序号逐条执行 `no ip access-list ACL_LEAK_N` 删除对应的 ACL_LEAK 系列对象，并执行以下兜底清理：

DUTA：

```text
configure terminal
no ip access-list ACL_LOG_FUNC
end
```

清理后检查：

- 在 DUTA 执行 `show running-config` 与 `show access-list`，确认 ACL_LOG_FUNC 及 ACL_LEAK_1 至 ACL_LEAK_140 均已删除，残留对象数 = 0。
- 清理命令返回成功，无 `% Invalid input`、`% Incomplete command` 等错误回显。
- 检查 ACL log 表项已释放；若当前固件仍占用表项，记录为已知缺陷并将子用例 0020.2 结论记为 `Blocked`。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 步骤：基线 / 确认初始状态 | 初始状态与 3.1 一致，可下发 log 规则 |  |  |  |
| 步骤：触发 / 子用例 0020.1：配置并查询含 log 的 ACL 规则 | 命令被接受且无 `acl log entry is full` 回显，运行配置包含 `10 permit tcp any any log` |  |  |  |
| 步骤：触发 / 子用例 0020.2：重复创建并删除含 log 的 ACL | 每次创建与删除均成功，失败时记录失败序号并终止循环 |  |  |  |
| 步骤：观测 / 子用例 0020.2：确认 log 表项释放 | 全部 140 次成功，失败序号 = -1，未出现表项耗尽 |  |  |  |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留 ACL 与 log 表项占用 |  |  |  |
| 观测：协议状态面 / 下发 `10 permit tcp any any log` 后检查命令回显 | 回显不包含 `acl log entry is full` 及 `%` 错误 |  |  |  |
| 观测：表项面 / `show running-config` 与 `show access-list` | 包含 `10 permit tcp any any log`，删除后无残留 |  |  |  |
| 观测：计数 / 告警面 / 连续 140 次创建与删除 | 140 次成功，失败序号 = -1 |  |  |  |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 无 ACL_LOG_FUNC 与 ACL_LEAK 系列残留 |  |  |  |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0020.1` |  |  |  |
| `0020.2` |  |  |  |

已知缺陷与子用例结果说明：子用例 0020.2 在当前固件下预期结论为 `Blocked`（删除含 `log` 规则的 ACL 后不释放 log 表项，需独立 DUT 复测），不得与子用例 0020.1 共用被历史泄漏占满 log 表项的设备。

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
