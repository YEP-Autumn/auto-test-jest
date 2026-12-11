# OVSDB enable 命令在当前环境不可用（Blocked：设备不支持，手册已定义）

> 依据 `../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0010 | OVSDB enable 命令在当前环境不可用（Blocked：设备不支持，手册已定义） | `0010-NETWORK_VIRTUALIZATION-OVSDB_NEG.test.ts` | P1 / 功能 | Blocked |

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：OVSDB enable 命令在当前环境不可用（Blocked：设备不支持，手册已定义）
- 所属特性 / 分组：`17-NETWORK_VIRTUALIZATION` / `05-ovsdb`
- 级别 / 类型：P1 / 功能
- 执行方式：自动化脚本
- 关联：`test/feature/17-NETWORK_VIRTUALIZATION/05-ovsdb/neg/0010-NETWORK_VIRTUALIZATION-OVSDB_NEG.test.ts`

### 1.1 标准依据

| 标准 / 文档 | 条款 | 本用例验证的要求 |
| --- | --- | --- |
| 设备命令参考 | `ovsdb enable`（17.2.1） | 全局配置模式下使能 OVSDB 功能 |

### 1.2 能力前提

| 项 | 要求 | 说明 |
| --- | --- | --- |
| 设备 profile | `default` | 设备应支持 OVSDB |
| 端口形态 | 无特殊要求 | 本用例只验证全局命令 |
| 软件版本 | 接受 `ovsdb enable` | 当前设备返回 `% Invalid input`，标记 Blocked |

## 2. 组网与拓扑

单设备 CLI 用例，无需额外拓扑；设备通过管理网或带内口登录。

## 3. 预置条件

### 3.1 协议基线参数

| 参数 | 取值 | 说明 |
| --- | --- | --- |
| 命令模式 | 全局配置模式 | `configure terminal` |
| 管理地址 | 未指定 | 使用命令默认行为 |

### 3.2 初始状态

- 设备未配置 OVSDB。
- 设备可通过 Telnet/SSH 登录，并可进入全局配置模式。
- 用例结束后按第 5 章清理现场。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
ovsdb enable
end
```

### 4.2 观测与预期

| 观测项 | 预期 |
| --- | --- |
| `ovsdb enable` 回显 | 支持该命令的设备应接受配置；当前设备返回 `% Invalid input` |
| `show running-config \| include ovsdb` | 支持该命令的设备应包含 `ovsdb enable` |

### 4.3 判定标准

- 命令被接受并写入运行配置：`Pass`。
- 当前设备返回 `% Invalid input`：标记 `Blocked`，不判为功能失败。
- 清理后运行配置不包含 OVSDB 条目。

## 5. 清理与恢复

DUTA：

```text
configure terminal
no ovsdb enable
end
```

## 6. 备注

- COMMAND 手册 17.2.1 已定义 `ovsdb enable`，因此不再将“命令不支持”作为通过条件。
- 当前设备拒绝该命令，按环境能力不足标记 Blocked，待设备支持后改为正向用例。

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
| `0010` | Blocked | 当前设备返回 `% Invalid input` | |
