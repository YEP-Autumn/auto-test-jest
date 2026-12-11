# PTP device-type 拒绝非法类型 tc

> 依据 `../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0030 | PTP device-type 拒绝非法类型 tc | `0030-NETWORK_MANAGEMENT-PTP_NEG.test.ts` | P1 / 反向 | 待执行 |

## 1. 基本信息

- 用例编号：`0030`
- 用例标题：PTP device-type 拒绝非法类型 tc
- 所属特性 / 分组：`09-NETWORK_MANAGEMENT` / `03-ptp`
- 级别 / 类型：P1 / 反向
- 执行方式：自动化脚本
- 关联：`test/feature/09-NETWORK_MANAGEMENT/03-ptp/neg/0030-NETWORK_MANAGEMENT-PTP_NEG.test.ts`

### 1.1 标准依据

| 标准 / 文档 | 条款 | 本用例验证的要求 |
| --- | --- | --- |
| 设备命令参考 | `ptp device-type`（15.3.5） | 时钟类型只接受 `bc`、`oc`、`e2etc`、`p2ptc` |

### 1.2 能力前提

| 项 | 要求 | 说明 |
| --- | --- | --- |
| 设备 profile | `default` | 设备支持 PTP |
| 端口形态 | 无特殊要求 | 本用例只验证全局命令参数 |

## 2. 组网与拓扑

单设备 CLI 用例，无需额外拓扑；设备通过管理网或带内口登录。

## 3. 预置条件

### 3.1 协议基线参数

| 参数 | 取值 | 说明 |
| --- | --- | --- |
| 合法时钟类型 | `bc`、`oc`、`e2etc`、`p2ptc` | COMMAND 手册定义 |
| 非法时钟类型 | `tc` | 本用例验证值 |

### 3.2 初始状态

- PTP 全局配置为默认状态。
- 设备可通过 Telnet/SSH 登录，并可进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
ptp device-type tc
end
```

### 4.2 观测与预期

| 观测项 | 预期 |
| --- | --- |
| `ptp device-type tc` 回显 | 包含 `% Invalid input` |
| `show running-config \| include ptp device-type` | 不出现 `ptp device-type tc` |

### 4.3 判定标准

- 非法时钟类型被设备拒绝，脚本 `testHelper.result()` 为 true。
- 运行配置中无非法类型残留。

## 5. 清理与恢复

本用例无有效配置，无需清理。

## 6. 备注

- `tc` 不是 COMMAND 手册定义的时钟类型，本用例验证参数合法性，不表示 PTP 命令整体不支持。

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
| `0030` | | | |
