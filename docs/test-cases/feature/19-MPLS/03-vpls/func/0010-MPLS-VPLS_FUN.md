# 支持配置 mpls l2-circuit 并在 show mpls l2-circuit 中显示

> 依据 `../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0010 | 支持配置 mpls l2-circuit 并在 show mpls l2-circuit 中显示 | `0010-MPLS-VPLS_FUN.test.ts` | P1 / 功能 | 待执行 |

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：支持配置 mpls l2-circuit 并在 `show mpls l2-circuit` 中显示
- 所属特性 / 分组：`19-MPLS` / `03-vpls`
- 级别 / 类型：P1 / 功能
- 执行方式：自动化脚本
- 关联：`test/feature/19-MPLS/03-vpls/func/`

### 1.1 标准依据

| 标准 / 文档 | 条款 | 本用例验证的要求 |
| --- | --- | --- |
| 设备配置指导 | MPLS VPWS/L2VPN 章节 | `mpls l2-circuit` 可创建二层虚电路 |
| 设备命令参考 | `mpls l2-circuit`、`show mpls l2-circuit` | 命令参数、显示与删除行为正确 |

### 1.2 能力前提

| 项 | 要求 | 说明 |
| --- | --- | --- |
| 设备 profile | `mpls` | 当前版本支持 MPLS L2-circuit |
| 端口形态 | 无需业务端口 | 本用例只验证全局虚电路配置 |
| 软件版本 | 支持 `mpls l2-circuit` | 命令被接受时继续执行 |

## 2. 组网与拓扑

单设备配置用例，无需额外拓扑；设备通过管理网或带内口登录。

```text
          +--------+
          |  DUTA  |
          +--------+
```

## 3. 预置条件

### 3.1 协议基线参数

| 参数 | 取值 | 说明 |
| --- | --- | --- |
| 虚电路名称 | `pw1` | 本用例创建的二层虚电路名称 |
| VC-ID | `1` | 有效范围内取值 |
| 对端地址 | `100.100.100.1` | 虚电路对端 IPv4 地址 |
| 建立方式 | `manual` | 不通过信令建立 |

### 3.2 初始状态

- 设备上不存在名称为 `pw1` 的 `mpls l2-circuit` 配置。
- 设备可通过 Telnet/SSH 登录，并可进入全局配置模式。
- 用例结束后按第 5 章清理现场。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
mpls l2-circuit pw1 1 100.100.100.1 manual
end
```

### 4.2 观测与预期

| 观测命令 | 预期 |
| --- | --- |
| `show mpls l2-circuit` | 存在 `pw1` 且 VC-ID 为 `1` 的表项 |
| `show running-config \| include mpls l2-circuit` | 存在 `mpls l2-circuit pw1 1 100.100.100.1 manual` |

### 4.3 判定标准

- 配置命令被设备接受，无 `% Invalid input`、`% Incomplete command` 等错误。
- 观测回显满足预期，脚本 `testHelper.result()` 为 true。
- 删除后 `show mpls l2-circuit` 中不再出现 `pw1`。

## 5. 清理与恢复

DUTA：

```text
configure terminal
no mpls l2-circuit pw1
end
```

## 6. 备注

- 当前版本支持 `mpls l2-circuit`，不再按“命令不支持”设计负向用例。
- 本用例不保存配置，仅修改运行配置并在第 5 章恢复。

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
