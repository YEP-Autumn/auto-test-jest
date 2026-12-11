# time-range 绝对/周期时间范围

> 本文依据 `docs/spec/test-case-template.md` 编写，覆盖本脚本的测试用例；文档中的子用例与脚本中的 `test()` 一一对应。
> 同一目录的脚本共用公共拓扑、预置条件与判定口径；各子用例仅描述配置、触发、观测与清理差异。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0010 | time-range 绝对/周期时间范围 | `0010-SECURITY-TIME_RANGE_CLI.test.ts` | P1 / CLI | 通过 |

## 1. 基本信息（用例）

- 用例编号：`0010`
- 用例标题：安全性 时间段配置测试用例
- 所属特性 / 分组：`07-SECURITY` / `时间段配置`
- 级别 / 类型：P1 / CLI
- 执行方式：手工 / 自动化脚本
- 预估耗时：约 2 分钟（按每条用例 2 至 3 分钟估算）
- 关联：`test/feature/07-SECURITY/03-time_range/cli/`；设计模板见 [test-case-template.md](../../../../spec/test-case-template.md)

### 1.1 标准依据

| 标准 / RFC | 条款 | 本文档验证的要求 |
| --- | --- | --- |
| 设备配置指导 7.3 | 7.3 | 时间段配置与回显 |
| 设备命令参考 11.3 | 时间段配置 | 命令参数、回显与删除 |

### 1.2 能力前提

| 项 | 要求 | 说明 |
| --- | --- | --- |
| 设备 profile | `default` | 确认特性可用范围 |
| License / 单板 | 支持时间段配置相关命令 | 确认功能授权与端口能力 |
| 端口形态 | 至少 2 个可配置接口 | 确认接口类型与数量 |
| 规格 | 表项、实例或邻居数满足用例要求 | 确认数量上限 |

能力不匹配时，用例结果标记为 `Blocked`，记录缺失项；环境具备后补测。规格低于用例要求时，仅执行基线用例，并记录规格差异。

## 2. 组网与拓扑

本文档未使用设备端口占位符与测试仪端口；按脚本中的设备登录信息执行。

| 设备 / 对象 | 端口占位符 | 说明 |
| --- | --- | --- |
| DUTA ~ DUTD | 无 | 脚本未使用设备端口占位符 |

## 3. 预置条件

### 3.1 协议基线参数

| 参数 | 取值 | 说明 |
| --- | --- | --- |
| 接口地址 / VLAN / VNI | 见第 4 节各子用例配置 | 按拓扑规划 |
| 协议进程 / 实例 | 见第 4 节各子用例配置 | 同一用例内保持一致 |
| 定时器 | 设备默认值 | 用例另有说明时以用例配置为准 |
| MTU | 1500 | 邻居建立前确认一致 |
| 收敛等待 | 优先使用就绪检查 | 固定等待见各子用例 |

### 3.2 初始状态

- 设备接口处于默认二层或三层状态；本文档涉及的 VLAN、VRF、协议进程、静态路由、隧道、ACL、QoS 对象均为空。
- 设备已具备 console、telnet 或 ssh 登录方式，可进入全局配置模式。
- 现场保留：默认清理；保留位置：...

## 4. 测试步骤与预期结果

本文档各子用例的公共执行顺序如下。

| 步骤 | 设备 | 动作 | 预期 |
| --- | --- | --- | --- |
| 1 | 全部 DUT | 执行基线检查命令 | 初始状态符合 3.2 |
| 2 | 各 DUT | 按 4.N 的配置块下发命令 | 命令均被接受，无 `% Invalid input` 等报错 |
| 3 | 各 DUT / 测试仪 | 按 4.N 的触发与等待执行 | 就绪条件满足 |
| 4 | 各 DUT / 测试仪 | 按 4.N 的观测与预期校验 | 全部预期满足 |
| 5 | 各 DUT | 按 4.N 的清理块恢复 | 无本用例残留 |

> 命令中的 `<PortA>` 至 `<PortD>` 为逻辑端口名，执行前替换为实际接口名。
> 观测面说明见 `test-case-template.md` 附录 A；判定标准与常用定时器见附录 B。

### 4.1 用例 0010：time-range 绝对/周期时间范围

- 级别 / 类型：P1 / CLI
- 预估耗时：约 2 分钟
- 脚本：`0010-SECURITY-TIME_RANGE_CLI.test.ts`

**执行顺序**

| 顺序 | 动作 | 对象 |
| --- | --- | --- |
| 1 | 配置 | DUTA |
| 2 | 观测 | DUTA |
| 3 | 清理 | DUTA |

**配置**

DUTA：

```text
configure terminal
time-range TC_TR_ABS
absolute start 00:00:00 jan 1 2024 end 23:59:59 dec 31 2030
end
configure terminal
time-range TC_TR_DAILY
periodic 08:00 daily to 18:00
end
configure terminal
time-range TC_TR_WEEK
periodic 08:00 monday to 18:00 friday
end
configure terminal
time-range TC_TR_WEEKDAYS
periodic 09:00 weekdays to 17:00
end
configure terminal
time-range TC_TR_WEEKEND
periodic 09:00 weekend to 17:00
end
```

**观测与预期**

- DUTA：执行 `show running-config`，回显应包含以下内容：

  - `time-range TC_TR_ABS`
  - `absolute start 00:00:00 Jan 01 2024 end 23:59:59 Dec 31 2030`
  - `time-range TC_TR_DAILY`
  - `periodic 08:00 daily to 18:00`
  - `time-range TC_TR_WEEK`
  - `periodic 08:00 Mon to 18:00 Fri`

**清理**

DUTA：

```text
configure terminal
no time-range TC_TR_ABS
no time-range TC_TR_DAILY
no time-range TC_TR_WEEK
no time-range TC_TR_WEEKDAYS
no time-range TC_TR_WEEKEND
end
```

**判定**

配置命令均被接受，观测项全部满足，清理后无本用例残留 → `Pass`；任一必检项不满足 → `Fail`；环境或能力不足 → `Blocked`。

## 5. 清理与恢复

各子用例的清理命令见第 4 节对应小节。用例执行完毕后，按设备执行以下检查，确认本文档新增对象均已删除。

```text
show running-config
show access-list
show time-range
```

清理顺序：业务路由 → 接口、隧道与 loopback → 协议进程 → VRF → 接口回二层。清理完成后重新执行上述命令，确认无本文档对象残留。

## 6. 备注 / 标准裁剪

| # | 项 | 说明 |
| --- | --- | --- |
| 1 | 标准裁剪 | 设备支持可选特性时执行对应测试点；能力未覆盖时标记 `Blocked` 并注明原因 |
| 2 | 脚本与文档一致性 | 本文以当前脚本为事实来源；脚本修改后应同步更新本文 |

## 7. 执行与结果记录

| 项 | 内容 |
| --- | --- |
| 执行时间 / 执行人 | 2026-12-11 |
| 结论 | `Pass` |
| 实际观测 | 绝对/每日/工作日/周末 time-range 均下发成功，运行配置包含对应 absolute/periodic 条目。 |
| 证据 | `/tmp/opencode/test-runs/time-range-cli-0010.log` |
| 关联缺陷 / 需求 | |

逐条结果（与用例编号一一对应）：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0010` | `Pass` | time-range 配置与运行配置回显匹配 | `/tmp/opencode/test-runs/time-range-cli-0010.log` |
