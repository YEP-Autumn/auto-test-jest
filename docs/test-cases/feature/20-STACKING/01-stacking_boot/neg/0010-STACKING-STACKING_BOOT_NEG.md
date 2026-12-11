# 当前测试环境无法组建堆叠，stack enable 被拒绝（Blocked：需堆叠设备）

> 依据 `../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0010 | 当前测试环境无法组建堆叠，stack enable 被拒绝（Blocked：需堆叠设备） | `0010-STACKING-STACKING_BOOT_NEG.test.ts` | P1 / 功能 | Blocked |

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：当前测试环境无法组建堆叠，stack enable 被拒绝（Blocked：需堆叠设备）
- 所属特性 / 分组：`20-STACKING` / `01-stacking_boot`
- 级别 / 类型：P1 / 功能
- 执行方式：自动化脚本
- 关联：`test/feature/20-STACKING/01-stacking_boot/neg/0010-STACKING-STACKING_BOOT_NEG.test.ts`

### 1.1 标准依据

| 标准 / 文档 | 条款 | 本用例验证的要求 |
| --- | --- | --- |
| 设备命令参考 | `stack enable`（20.1.1） | 全局配置模式使能堆叠功能，重启后生效 |

### 1.2 能力前提

| 项 | 要求 | 说明 |
| --- | --- | --- |
| 设备形态 | 支持堆叠的多芯片设备 | 当前测试环境为单芯片设备，无法组建堆叠 |
| 软件版本 | 接受 `stack enable` | 当前环境返回拒绝信息，标记 Blocked |

## 2. 组网与拓扑

单设备 CLI 用例，无需额外拓扑；设备通过管理网或带内口登录。

## 3. 预置条件

### 3.1 协议基线参数

| 参数 | 取值 | 说明 |
| --- | --- | --- |
| 堆叠成员 | 默认 | 本用例只验证全局使能 |

### 3.2 初始状态

- 设备未使能堆叠。
- 设备可通过 Telnet/SSH 登录，并可进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
stack enable
end
```

### 4.2 观测与预期

| 观测项 | 预期 |
| --- | --- |
| `stack enable` 回显 | 支持堆叠的设备应接受配置并提示重启生效；当前环境返回拒绝信息 |
| `show running-config \| include stack` | 支持堆叠的设备应包含 `stack enable` |

### 4.3 判定标准

- 命令被接受：`Pass`，按堆叠设备流程继续验证。
- 当前环境返回拒绝信息：标记 `Blocked`，不判为功能失败。
- 清理后运行配置不包含 `stack enable`。

## 5. 清理与恢复

DUTA：

```text
configure terminal
no stack enable
end
```

## 6. 备注

- COMMAND 手册 20.1.1 已定义 `stack enable`，本用例不再将“命令不支持”作为通过条件。
- 当前测试环境为单芯片设备，无法组建堆叠，标记 Blocked，待堆叠设备后重写为组建/主备/双主用例。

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
| `0010` | Blocked | 当前环境无堆叠设备 | |
