# 支持配置 mpls vpls 实例并在 show mpls vpls 中显示

> 依据 `../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0010 | 支持配置 mpls vpls 实例并在 show mpls vpls 中显示 | `0010-MPLS-VPLS_CLI.test.ts` | P1 / CLI | 待执行 |

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：支持配置 `mpls vpls` 实例并在 `show mpls vpls` 中显示
- 所属特性 / 分组：`19-MPLS` / `03-vpls`
- 级别 / 类型：P1 / CLI
- 执行方式：自动化脚本
- 关联：`test/feature/19-MPLS/03-vpls/cli/`

### 1.1 标准依据

| 标准 / 文档 | 条款 | 本用例验证的要求 |
| --- | --- | --- |
| 设备配置指导 | MPLS VPLS 章节 | `mpls vpls` 创建 VPLS 实例并配置对端 |
| 设备命令参考 | `mpls vpls`、`vpls-peer`、`show mpls vpls` | 配置回显与实例状态显示正确 |

### 1.2 能力前提

| 项 | 要求 | 说明 |
| --- | --- | --- |
| 设备 profile | `mpls` | 当前版本支持 VPLS |
| 端口形态 | 无需业务端口 | 本用例只验证全局 VPLS 实例 |
| 软件版本 | 支持 `show mpls vpls` | 命令可执行并返回实例表 |

## 2. 组网与拓扑

单设备配置与查询用例，无需额外拓扑；设备通过管理网或带内口登录。

```text
          +--------+
          |  DUTA  |
          +--------+
```

## 3. 预置条件

### 3.1 协议基线参数

| 参数 | 取值 | 说明 |
| --- | --- | --- |
| VPLS 名称 | `v1` | 本用例创建的 VPLS 实例名 |
| VPLS-ID | `100` | 本用例使用的 VPLS 标识 |
| 对端地址 | `1.1.1.1` | 静态 VPLS 对端 IPv4 地址 |
| 对端模式 | `raw` | VPLS 对端封装模式 |

### 3.2 初始状态

- 设备上不存在名称为 `v1`、VPLS-ID 为 `100` 的 VPLS 实例。
- 设备可通过 Telnet/SSH 登录，并可进入全局配置模式。
- 用例结束后按第 5 章清理现场。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
mpls vpls v1 100
vpls-peer 1.1.1.1 raw
exit
end
```

### 4.2 观测与预期

| 观测命令 | 预期 |
| --- | --- |
| `show mpls vpls` | 存在实例 `v1`，VPLS-ID 为 `100` |
| `show running-config \| include vpls` | 同时存在 `mpls vpls v1 100` 与 `vpls-peer 1.1.1.1 raw` |

### 4.3 判定标准

- 配置命令被设备接受，无 `% Invalid input`、`% Incomplete command` 等错误。
- 观测回显满足预期，脚本 `testHelper.result()` 为 true。
- 删除后 `show mpls vpls` 中不再出现 `v1`。

## 5. 清理与恢复

DUTA：

```text
configure terminal
no mpls vpls v1
end
```

## 6. 备注

- 当前版本支持 `show mpls vpls`，不再按“命令不支持”设计负向用例。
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
