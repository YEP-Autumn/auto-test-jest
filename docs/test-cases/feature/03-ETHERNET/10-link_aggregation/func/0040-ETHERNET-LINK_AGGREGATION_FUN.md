# LACP passive 模式在 show lacp internal 显示 SP 标志

> 依据 `../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0070 | LACP passive 模式显示 SP 标志 | `0040-ETHERNET-LINK_AGGREGATION_FUN.test.ts` | P1 / 功能 | 通过 |

## 1. 基本信息

- 用例编号：`0070`
- 用例标题：LACP passive 模式在 `show lacp internal` 显示 SP 标志
- 所属特性 / 分组：`03-ETHERNET` / `10-link_aggregation`
- 级别 / 类型：P1 / 功能
- 关联功能点：`F-ETH-LAG-01`（LACP 动态聚合模式与状态）
- 关联脚本：`0040-ETHERNET-LINK_AGGREGATION_FUN.test.ts`

### 1.1 标准依据

| 标准 / 文档 | 条款 | 本用例验证的要求 |
| --- | --- | --- |
| IEEE 802.3ad / LACP | 端口被动模式 | Passive 端口等待对端发起协商 |
| 设备命令参考 | `channel-group` / `show lacp internal` | 模式标志与端口状态显示正确 |

### 1.2 能力前提

| 项 | 要求 | 说明 |
| --- | --- | --- |
| 设备 profile | `default` | 支持 LACP |
| 端口 | PortA 可用 | 端口 down 或不可用时标记 Blocked |

## 2. 组网与拓扑

单设备；PortA 加入 LACP 组，无对端时状态为 `indep`，但模式标志应为 `SP`（Slow + Passive）。

## 3. 预置条件

- PortA 为默认二层端口。
- 不存在 channel-group 1。

## 4. 测试步骤与预期结果

### 4.1 配置

```text
configure terminal
interface PortA
channel-group 1 mode passive
end
```

### 4.2 观测与预期

```text
show lacp internal
```

预期：

```text
Channel group 1
PortA     SP     indep     ...
```

### 4.3 判定标准

- `show lacp internal` 出现 Channel group 1。
- PortA 行标志为 `SP`，状态列为 `indep`。
- 删除 channel-group 后配置清除。

## 5. 清理与恢复

```text
configure terminal
interface PortA
no channel-group
end
```

## 6. 备注

- 本用例验证被动模式标志，不要求对端设备。
