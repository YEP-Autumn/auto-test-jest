# 支持配置 mpls l2-circuit 并通过 show mpls vc-table 查询

> 依据 `../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0010 | 支持配置 mpls l2-circuit 并通过 show mpls vc-table 查询 | `0010-MPLS-VPWS_CLI.test.ts` | P1 / CLI | 待执行 |

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：支持配置 mpls l2-circuit 并通过 show mpls vc-table 查询
- 所属特性 / 分组：`19-MPLS` / `04-vpws`
- 级别 / 类型：P1 / CLI
- 执行方式：自动化脚本
- 关联：`test/feature/19-MPLS/04-vpws/cli/0010-MPLS-VPWS_CLI.test.ts`

### 1.1 标准依据

| 标准 / 文档 | 条款 | 本用例验证的要求 |
| --- | --- | --- |
| 设备命令参考 | `mpls-l2-circuit`（19.4.2） | 配置二层虚电路 |
| 设备命令参考 | `show mpls vc-table`（19.4.5） | 查询虚电路表项 |

### 1.2 能力前提

| 项 | 要求 | 说明 |
| --- | --- | --- |
| 设备 profile | `mpls` | 当前版本支持 VPWS |
| 端口形态 | 无需业务端口 | 本用例只验证全局虚电路配置 |
| 软件版本 | 支持 `show mpls vc-table` | 命令可执行并返回表项 |

## 2. 组网与拓扑

单设备配置与查询用例，无需额外拓扑；设备通过管理网或带内口登录。

## 3. 预置条件

### 3.1 协议基线参数

| 参数 | 取值 | 说明 |
| --- | --- | --- |
| 虚电路名称 | `t1` | 本用例创建的二层虚电路 |
| VC-ID | `200` | 虚电路标识 |
| 对端地址 | `192.168.11.10` | 虚电路对端 IPv4 地址 |
| 封装方式 | `raw` | 虚电路封装模式 |

### 3.2 初始状态

- 设备上不存在名称为 `t1` 的 `mpls l2-circuit` 配置。
- 设备可通过 Telnet/SSH 登录，并可进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
mpls l2-circuit t1 200 192.168.11.10 raw
end
```

### 4.2 观测与预期

| 观测命令 | 预期 |
| --- | --- |
| `show mpls vc-table` | 存在 VC-ID `200`、对端 `192.168.11.10` 的表项 |
| `show running-config \| include mpls l2-circuit` | 存在 `mpls l2-circuit t1 200 192.168.11.10 raw` |

### 4.3 判定标准

- 配置命令被设备接受，无 `% Invalid input`、`% Incomplete command` 等错误。
- `show mpls vc-table` 回显匹配 `200` 与 `192.168.11.10`。
- 清理后虚电路表项不再出现 `t1`。

## 5. 清理与恢复

DUTA：

```text
configure terminal
no mpls l2-circuit t1
end
```

## 6. 备注

- 当前版本支持 `mpls-l2-circuit` 与 `show mpls vc-table`，本用例按正向 CLI 验证设计，不再使用“命令不支持”的描述。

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
