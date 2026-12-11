# OVSDB 非法子命令被拒绝

> 依据 `../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0020 | OVSDB 非法子命令被拒绝 | `0020-NETWORK_VIRTUALIZATION-OVSDB_NEG.test.ts` | P1 / 反向 | 待执行 |

## 1. 基本信息

- 用例编号：`0020`
- 用例标题：OVSDB 非法子命令被拒绝
- 所属特性 / 分组：`17-NETWORK_VIRTUALIZATION` / `05-ovsdb`
- 级别 / 类型：P1 / 反向
- 执行方式：自动化脚本
- 关联：`test/feature/17-NETWORK_VIRTUALIZATION/05-ovsdb/neg/0020-NETWORK_VIRTUALIZATION-OVSDB_NEG.test.ts`

### 1.1 标准依据

| 标准 / 文档 | 条款 | 本用例验证的要求 |
| --- | --- | --- |
| 设备命令参考 | 17.2 OVSDB 命令 | 只接受 `ovsdb enable`、`ovsdb port enable` 等已定义子命令 |

### 1.2 能力前提

| 项 | 要求 | 说明 |
| --- | --- | --- |
| 设备 profile | `default` | 非法命令应在解析阶段被拒绝 |
| 端口形态 | 无特殊要求 | 本用例只验证全局命令 |

## 2. 组网与拓扑

单设备 CLI 用例，无需额外拓扑；设备通过管理网或带内口登录。

## 3. 预置条件

### 3.1 协议基线参数

| 参数 | 取值 | 说明 |
| --- | --- | --- |
| 命令模式 | 全局配置模式 | `configure terminal` |
| 非法命令 | `ovsdb`、`openvswitch`、`ovsdb invalid-subcommand` | 均不是 COMMAND 手册定义的完整命令 |

### 3.2 初始状态

- 设备未配置 OVSDB。
- 设备可通过 Telnet/SSH 登录，并可进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
ovsdb
openvswitch
ovsdb invalid-subcommand
end
```

### 4.2 观测与预期

| 观测项 | 预期 |
| --- | --- |
| `ovsdb` | 返回 `% Invalid input` 或 `% Incomplete command` |
| `openvswitch` | 返回 `% Invalid input` |
| `ovsdb invalid-subcommand` | 返回 `% Invalid input` |

### 4.3 判定标准

- 上述非法命令均未被执行。
- `show running-config \| include ovsdb` 中不出现非法子命令。
- 脚本 `testHelper.result()` 为 true。

## 5. 清理与恢复

本用例无有效配置，无需清理。

## 6. 备注

- 本用例只验证非法子命令，不再断言 COMMAND 手册已定义的 `ovsdb enable` 不支持。
- 设备能力不足时，`ovsdb enable` 由 0010 用例标记 Blocked。

## 7. 执行结果

| 项 | 内容 |
| --- | --- |
| 执行时间 / 执行人 | |
| 结论 | `Pass` / `Fail` / `Blocked` |
| 实际观测 | |
| 证据 | |
| 关联缺陷 / 需求 | |

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0020` | | | |
