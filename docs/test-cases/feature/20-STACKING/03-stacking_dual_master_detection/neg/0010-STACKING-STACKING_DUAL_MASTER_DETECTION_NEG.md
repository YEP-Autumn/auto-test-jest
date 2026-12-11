# 当前测试环境无法验证 stack dual-active 检测（Blocked：需堆叠设备）

> 依据 `../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0010 | 当前测试环境无法验证 stack dual-active 检测（Blocked：需堆叠设备） | `0010-STACKING-STACKING_DUAL_MASTER_DETECTION_NEG.test.ts` | P1 / 功能 | Blocked |

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：当前测试环境无法验证 stack dual-active 检测（Blocked：需堆叠设备）
- 所属特性 / 分组：`20-STACKING` / `03-stacking_dual_master_detection`
- 级别 / 类型：P1 / 功能
- 执行方式：自动化脚本
- 关联：`test/feature/20-STACKING/03-stacking_dual_master_detection/neg/0010-STACKING-STACKING_DUAL_MASTER_DETECTION_NEG.test.ts`

### 1.1 标准依据

| 标准 / 文档 | 条款 | 本用例验证的要求 |
| --- | --- | --- |
| 设备命令参考 | `stack dual-active detect mode direct`（20.1.12） | 配置直连方式双主检测 |

### 1.2 能力前提

| 项 | 要求 | 说明 |
| --- | --- | --- |
| 设备形态 | 支持堆叠的设备 | 当前测试环境为单芯片设备，无法形成双主 |
| 软件版本 | 接受 `stack dual-active detect mode direct` | 当前环境返回 `% Invalid input`，标记 Blocked |

## 2. 组网与拓扑

单设备 CLI 用例，无需额外拓扑；设备通过管理网或带内口登录。

## 3. 预置条件

### 3.1 协议基线参数

| 参数 | 取值 | 说明 |
| --- | --- | --- |
| 双主检测方式 | `direct` | 直连方式 |

### 3.2 初始状态

- 设备未配置双主检测。
- 设备可通过 Telnet/SSH 登录，并可进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
stack dual-active detect mode direct
end
```

### 4.2 观测与预期

| 观测项 | 预期 |
| --- | --- |
| `stack dual-active detect mode direct` 回显 | 支持堆叠的设备应接受配置；当前环境返回 `% Invalid input` |
| `show running-config \| include dual-active` | 支持堆叠的设备应包含双主检测配置 |

### 4.3 判定标准

- 命令被接受并写入运行配置：`Pass`。
- 当前环境返回 `% Invalid input`：标记 `Blocked`，不判为功能失败。
- 清理后运行配置无 `dual-active` 残留。

## 5. 清理与恢复

DUTA：

```text
configure terminal
no stack dual-active detect mode direct
end
```

## 6. 备注

- COMMAND 手册 20.1.12 已定义 `stack dual-active detect mode direct`。
- 当前测试环境为单芯片设备，无法形成双主，标记 Blocked，待堆叠设备后重写为双主检测/分裂合并用例。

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
