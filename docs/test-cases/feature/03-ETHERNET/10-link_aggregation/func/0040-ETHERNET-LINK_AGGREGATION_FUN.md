# LACP passive 模式在 show lacp internal 显示 SP 标志

## 1. 基本信息

- 用例编号：`0040`
- 用例标题：LACP passive 模式在 show lacp internal 显示 SP 标志
- 所属特性 / 分组：`03-ETHERNET` / `10-link_aggregation`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default` |
| 软件版本 | 无 |
| License | 无 |
| 端口数量 | 无 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

单设备；PortA 加入 LACP 组，无对端时状态为 `indep`，但模式标志应为 `SP`（Slow + Passive）。

## 3. 预置条件

### 3.1 初始状态

- 初始状态：接口和业务配置处于默认状态

## 4. 测试步骤与预期结果

### 4.1 配置

```text
configure terminal
interface PortA
channel-group 1 mode passive
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 配置 | 下发配置 | 按 4.1 执行 | 命令均被接受 |
| 观测 | `show lacp internal` | `show lacp internal` | 见 4.4 判据 |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 功能面 | `show lacp internal` | `show lacp internal` 出现 Channel group 1；PortA 行标志为 `SP`，状态列为 `indep`；删除 channel-group 后配置清除 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

判定规则：

- `show lacp internal` 出现 Channel group 1。
- PortA 行标志为 `SP`，状态列为 `indep`。
- 删除 channel-group 后配置清除。

补充说明：

- 本用例验证被动模式标志，不要求对端设备。

## 5. 清理

```text
configure terminal
interface PortA
no channel-group
end
```

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 功能面 | 见 4.4 判据 |  |  |  |
| 恢复 / 资源面 | 见 4.4 判据 |  |  |  |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0040` |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
