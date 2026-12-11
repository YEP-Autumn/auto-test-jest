# IPv6 VARP 虚拟地址命令在当前环境不可用（Blocked：设备不支持，手册已定义）

> 依据 `../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0010 | IPv6 VARP 虚拟地址命令在当前环境不可用（Blocked：设备不支持，手册已定义） | `0010-RELIABILITY-VARP_NEG.test.ts` | P1 / 功能 | Blocked |

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：IPv6 VARP 虚拟地址命令在当前环境不可用（Blocked：设备不支持，手册已定义）
- 所属特性 / 分组：`16-RELIABILITY` / `16-varp`
- 级别 / 类型：P1 / 功能
- 执行方式：自动化脚本
- 关联：`test/feature/16-RELIABILITY/16-varp/neg/0010-RELIABILITY-VARP_NEG.test.ts`

### 1.1 标准依据

| 标准 / 文档 | 条款 | 本用例验证的要求 |
| --- | --- | --- |
| 设备命令参考 | `ipv6 virtual-router address`（13.16.3） | 端口配置模式下配置虚拟 IPv6 地址，地址不能是链路本地地址 |

### 1.2 能力前提

| 项 | 要求 | 说明 |
| --- | --- | --- |
| 设备 profile | `default` | 设备应支持 IPv6 VARP |
| 端口形态 | 三层接口 | 需先关闭 `switchport` 并配置 IPv6 地址 |
| 软件版本 | 接受 `ipv6 virtual-router address` | 当前设备返回 `% Invalid input`，标记 Blocked |

## 2. 组网与拓扑

单设备 CLI 用例，无需额外拓扑；设备通过管理网或带内口登录。

## 3. 预置条件

### 3.1 协议基线参数

| 参数 | 取值 | 说明 |
| --- | --- | --- |
| 接口 | Port.A | 三层接口 |
| 接口 IPv6 地址 | `2001:db8:30::1/64` | 虚拟地址需与其同网段 |
| 虚拟 IPv6 地址 | `2001:db8:30::100` | 本用例待配置的虚拟地址 |

### 3.2 初始状态

- Port.A 为二层接口，未配置 IPv6 地址。
- 设备可通过 Telnet/SSH 登录，并可进入全局配置模式。
- 用例结束后按第 5 章清理现场。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
interface Port.A
no switchport
ipv6 address 2001:db8:30::1/64
ipv6 virtual-router address 2001:db8:30::100
end
```

### 4.2 观测与预期

| 观测项 | 预期 |
| --- | --- |
| `ipv6 virtual-router address` 回显 | 支持该命令的设备应接受配置；当前设备返回 `% Invalid input` |
| `show running-config interface Port.A` | 支持该命令的设备应包含虚拟 IPv6 地址 |

### 4.3 判定标准

- 命令被接受并写入运行配置：`Pass`。
- 当前设备返回 `% Invalid input`：标记 `Blocked`，不判为功能失败。
- 清理后接口恢复二层状态，无 IPv6 地址残留。

## 5. 清理与恢复

DUTA：

```text
configure terminal
interface Port.A
no ipv6 virtual-router address 2001:db8:30::100
no ipv6 address 2001:db8:30::1/64
switchport
end
```

## 6. 备注

- COMMAND 手册 13.16.3 已定义 `ipv6 virtual-router address`，因此不再将“命令不支持”作为通过条件。
- 当前设备拒绝该命令，按环境能力不足标记 Blocked，待设备支持后改为正向用例。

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
| `0010` | Blocked | 当前设备返回 `% Invalid input` | |
