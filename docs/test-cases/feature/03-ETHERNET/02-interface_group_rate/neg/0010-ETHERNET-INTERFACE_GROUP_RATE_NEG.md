# group-speed 1000 在当前接口返回 Unsupported CLI，接口组信息可查询

> 依据 `../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0010 | group-speed 1000 在当前接口返回 Unsupported CLI，接口组信息可查询 | `0010-ETHERNET-INTERFACE_GROUP_RATE_NEG.test.ts` | P1 / 功能 | Blocked |

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：group-speed 1000 在当前接口返回 Unsupported CLI，接口组信息可查询
- 所属特性 / 分组：`03-ETHERNET` / `02-interface_group_rate`
- 级别 / 类型：P1 / 功能
- 执行方式：自动化脚本
- 关联：`test/feature/03-ETHERNET/02-interface_group_rate/neg/0010-ETHERNET-INTERFACE_GROUP_RATE_NEG.test.ts`

### 1.1 标准依据

| 标准 / 文档 | 条款 | 本用例验证的要求 |
| --- | --- | --- |
| 设备命令参考 | `group-speed`（3.1.6） | 接口组速率支持 `1000`、`10G`、`25G`、`default` |
| 设备命令参考 | `show group-id info` | 查询接口组成员关系 |

### 1.2 能力前提

| 项 | 要求 | 说明 |
| --- | --- | --- |
| 设备 profile | `default` | 设备应支持 `group-speed` |
| 端口形态 | Port.A 所在接口组支持 1000M | 当前接口返回 `Unsupported CLI`，标记 Blocked |

## 2. 组网与拓扑

单设备 CLI 用例，无需额外拓扑；设备通过管理网或带内口登录。

## 3. 预置条件

### 3.1 协议基线参数

| 参数 | 取值 | 说明 |
| --- | --- | --- |
| 接口 | Port.A | 待配置接口 |
| 组速率 | `1000` | 目标速率 |

### 3.2 初始状态

- Port.A 为默认二层接口。
- 设备可通过 Telnet/SSH 登录，并可进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
interface Port.A
group-speed 1000
end
```

### 4.2 观测与预期

| 观测项 | 预期 |
| --- | --- |
| `group-speed 1000` 回显 | 当前接口返回 `Unsupported CLI`；支持的接口应接受配置 |
| `show group-id info` | 显示 `Group Id` 与 Port.A 的成员关系 |

### 4.3 判定标准

- 当前接口返回 `Unsupported CLI`：记录为 `Blocked`，不判为功能失败。
- 接口组信息查询正常，脚本 `testHelper.result()` 为 true。
- 清理后接口速率恢复默认。

## 5. 清理与恢复

DUTA：

```text
configure terminal
interface Port.A
no group-speed
end
```

## 6. 备注

- `group-speed` 是 COMMAND 手册 3.1.6 定义的命令；当前接口不支持 1000M 组速率，因此按能力不足标记 Blocked。
- 本用例不再表述为“当前版本不支持 group-speed”。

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
| `0010` | | | |
