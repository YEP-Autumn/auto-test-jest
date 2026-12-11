# traceroute 拒绝未定义的 hop 与 source 参数

> 依据 `../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0020 | traceroute 拒绝未定义的 hop 与 source 参数 | `0020-NETWORK_MANAGEMENT-NETWORK_DIAGNOSTIC_NEG.test.ts` | P1 / 反向 | 待执行 |

## 1. 基本信息

- 用例编号：`0020`
- 用例标题：traceroute 拒绝未定义的 hop 与 source 参数
- 所属特性 / 分组：`09-NETWORK_MANAGEMENT` / `01-network_diagnostic`
- 级别 / 类型：P1 / 反向
- 执行方式：自动化脚本
- 关联：`test/feature/09-NETWORK_MANAGEMENT/01-network_diagnostic/neg/0020-NETWORK_MANAGEMENT-NETWORK_DIAGNOSTIC_NEG.test.ts`

### 1.1 标准依据

| 标准 / 文档 | 条款 | 本用例验证的要求 |
| --- | --- | --- |
| 设备命令参考 | `traceroute`（15.1.2） | 只接受 `ip`、`vrf WORD`、`mgmt-if`、`-a`、`-si` 等已定义参数 |

### 1.2 能力前提

| 项 | 要求 | 说明 |
| --- | --- | --- |
| 设备 profile | `default` | 设备支持 `traceroute` |
| 端口形态 | 无特殊要求 | 本用例只验证命令参数解析 |

## 2. 组网与拓扑

单设备 CLI 用例，无需额外拓扑；设备通过管理网或带内口登录。

## 3. 预置条件

### 3.1 协议基线参数

| 参数 | 取值 | 说明 |
| --- | --- | --- |
| 目标地址 | `127.0.0.1` | 本机回环地址 |
| 非法 hop 参数 | `5` | COMMAND 手册未定义位置参数形式的 hop |
| 非法 source 参数 | `source 127.0.0.1` | COMMAND 手册使用 `-a` 指定源地址 |

### 3.2 初始状态

- 设备可通过 Telnet/SSH 登录，并可进入特权模式。

## 4. 测试步骤与预期结果

### 4.1 执行

DUTA：

```text
traceroute 127.0.0.1 5
traceroute 127.0.0.1 source 127.0.0.1
```

### 4.2 观测与预期

| 观测项 | 预期 |
| --- | --- |
| `traceroute 127.0.0.1 5` | 返回 `% Invalid input` |
| `traceroute 127.0.0.1 source 127.0.0.1` | 返回 `% Invalid input` |

### 4.3 判定标准

- 两条未定义参数均被设备拒绝。
- 脚本 `testHelper.result()` 为 true。

## 5. 清理与恢复

本用例无配置，无需清理。

## 6. 备注

- `traceroute` 命令本身由 COMMAND 手册 15.1.2 定义；本用例只验证未定义参数被拒绝，不表示命令整体不支持。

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
| `0020` | | | |
