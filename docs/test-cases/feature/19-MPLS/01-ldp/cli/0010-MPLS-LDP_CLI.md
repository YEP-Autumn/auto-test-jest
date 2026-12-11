# 支持创建 LDP 进程并写入运行配置

> 依据 `../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0010 | 支持创建 LDP 进程并写入运行配置 | `0010-MPLS-LDP_CLI.test.ts` | P1 / CLI | 待执行 |

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：支持创建 LDP 进程并写入运行配置
- 所属特性 / 分组：`19-MPLS` / `01-ldp`
- 级别 / 类型：P1 / CLI
- 执行方式：自动化脚本
- 关联：`test/feature/19-MPLS/01-ldp/cli/0010-MPLS-LDP_CLI.test.ts`

### 1.1 标准依据

| 标准 / 文档 | 条款 | 本用例验证的要求 |
| --- | --- | --- |
| 设备命令参考 | `router ldp`（19.1.32） | 全局配置模式启动 LDP 进程 |
| 设备命令参考 | `router-id`（19.1.33） | 配置 LDP router-id |

### 1.2 能力前提

| 项 | 要求 | 说明 |
| --- | --- | --- |
| 设备 profile | `mpls` | 当前版本支持 LDP |
| 端口形态 | 无需业务端口 | 本用例只验证 LDP 进程与 router-id |
| 软件版本 | 接受 `router ldp` | 命令可执行并写入运行配置 |

## 2. 组网与拓扑

单设备配置与查询用例，无需额外拓扑；设备通过管理网或带内口登录。

## 3. 预置条件

### 3.1 协议基线参数

| 参数 | 取值 | 说明 |
| --- | --- | --- |
| Loopback 接口 | `loopback0` | 提供 router-id 地址 |
| Loopback 地址 | `1.1.1.1/32` | 用作 LDP router-id |
| LDP 进程 | `router ldp` | 全局进程 |

### 3.2 初始状态

- 设备未配置 `loopback0` 与 LDP 进程。
- 设备可通过 Telnet/SSH 登录，并可进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
interface loopback0
ip address 1.1.1.1/32
exit
router ldp
router-id 1.1.1.1
end
```

### 4.2 观测与预期

| 观测命令 | 预期 |
| --- | --- |
| `show running-config \| include router` | 同时存在 `router ldp` 与 `router-id 1.1.1.1` |

### 4.3 判定标准

- 配置命令被设备接受，无 `% Invalid input`、`% Incomplete command` 等错误。
- 运行配置包含 `router ldp` 与 `router-id 1.1.1.1`。
- 清理后 LDP 进程与 loopback 地址均被删除。

## 5. 清理与恢复

DUTA：

```text
configure terminal
no router ldp
interface loopback0
no ip address
end
```

## 6. 备注

- 当前版本支持 `router ldp`，本用例按正向 CLI 验证设计，不再使用“命令不支持”的描述。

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
