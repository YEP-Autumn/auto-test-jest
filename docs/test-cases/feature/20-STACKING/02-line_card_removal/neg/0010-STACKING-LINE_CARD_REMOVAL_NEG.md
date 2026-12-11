# 当前测试环境无法验证 stack release slot（Blocked：需多线卡设备）

> 依据 `../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0010 | 当前测试环境无法验证 stack release slot（Blocked：需多线卡设备） | `0010-STACKING-LINE_CARD_REMOVAL_NEG.test.ts` | P1 / 功能 | Blocked |

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：当前测试环境无法验证 stack release slot（Blocked：需多线卡设备）
- 所属特性 / 分组：`20-STACKING` / `02-line_card_removal`
- 级别 / 类型：P1 / 功能
- 执行方式：自动化脚本
- 关联：`test/feature/20-STACKING/02-line_card_removal/neg/0010-STACKING-LINE_CARD_REMOVAL_NEG.test.ts`

### 1.1 标准依据

| 标准 / 文档 | 条款 | 本用例验证的要求 |
| --- | --- | --- |
| 设备命令参考 | `stack release slot`（20.1.7） | 删除指定堆叠成员线卡 |

### 1.2 能力前提

| 项 | 要求 | 说明 |
| --- | --- | --- |
| 设备形态 | 支持堆叠且有多线卡的设备 | 当前测试环境为单芯片设备，无线卡可移除 |
| 软件版本 | 接受 `stack release slot` | 当前环境返回 `% Invalid input`，标记 Blocked |

## 2. 组网与拓扑

单设备 CLI 用例，无需额外拓扑；设备通过管理网或带内口登录。

## 3. 预置条件

### 3.1 协议基线参数

| 参数 | 取值 | 说明 |
| --- | --- | --- |
| 槽位号 | `1` | 待移除的线卡槽位 |

### 3.2 初始状态

- 设备未配置堆叠线卡移除。
- 设备可通过 Telnet/SSH 登录，并可进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
stack release slot 1
end
```

### 4.2 观测与预期

| 观测项 | 预期 |
| --- | --- |
| `stack release slot 1` 回显 | 支持该命令的设备应执行线卡移除；当前环境返回 `% Invalid input` |
| `show stack topology` | 支持该命令的设备应不再显示被移除槽位 |

### 4.3 判定标准

- 命令被接受并完成线卡移除：`Pass`。
- 当前环境返回 `% Invalid input`：标记 `Blocked`，不判为功能失败。
- 清理后堆叠拓扑恢复正常。

## 5. 清理与恢复

DUTA：

```text
configure terminal
no stack release slot 1
end
```

## 6. 备注

- COMMAND 手册 20.1.7 已定义 `stack release slot`。
- 当前测试环境为单芯片设备，无线卡可移除，标记 Blocked，待堆叠/多线卡设备后重写。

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
| `0010` | Blocked | 当前环境无线卡可移除 | |
