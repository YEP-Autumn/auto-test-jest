# 支持在VLAN子接口上配置DHCPv6 Relay

> 依据 `../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0210 | 支持在VLAN子接口上配置DHCPv6 Relay | `0020-ETHERNET-VLAN_SUBIF_CLI.test.ts` | P1 / 功能 |  |

## 1. 基本信息

- 用例编号：`0210`
- 用例标题：支持在VLAN子接口上配置DHCPv6 Relay
- 所属特性 / 分组：`03-ETHERNET` / `03-l3_interface/01-vlan_subif`
- 级别 / 类型：P1 / 功能
- 执行方式：自动化脚本
- 关联：`0020-ETHERNET-VLAN_SUBIF_CLI.test.ts`

### 1.1 标准依据

| 标准 / 文档 | 条款 | 本用例验证的要求 |
| --- | --- | --- |
| 设备配置指导 | 03-ETHERNET 以太网对应章节 | 配置命令可执行、回显符合预期 |
| 设备命令参考 | 对应命令章节 | 命令参数、显示与删除行为正确 |

### 1.2 能力前提

| 项 | 要求 | 说明 |
| --- | --- | --- |
| 设备 profile | `default` | 特性在当前 profile 可用 |
| 端口形态 | 脚本使用的逻辑端口可用 | 端口能力不足时标记 Blocked |
| 软件版本 | 接受本用例命令 | 不支持时标记 Blocked |

## 2. 组网与拓扑

```text
                         +--------+
 StreamPort.A <=> PortA--|  DUTA  |--PortB <=> StreamPort.B
                         +--------+
```

单设备 CLI 用例，通过管理网或带内口登录。

## 3. 预置条件

### 3.1 协议基线参数

| 参数 | 取值 | 说明 |
| --- | --- | --- |
| 定时器 | 设备默认值 | 脚本另有说明时以脚本为准 |
| 端口 | 脚本中的逻辑端口 | 执行前替换为实际接口名 |

### 3.2 初始状态

- 相关接口、VLAN、协议进程、ACL、QoS 对象处于默认状态。
- 设备可通过 Telnet/SSH 登录，并可进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置步骤

1. 全局使能 IPv6 与 DHCPv6 Relay。
2. 创建 DHCPv6 服务器组 1，服务器地址为 `2001::2`。
3. 将 `Port.A` 改为三层接口并创建 VLAN 子接口 `.1`，配置 `dot1q termination vid 100`。
4. 子接口配置 IPv6 地址 `2001::1/64` 并加入 DHCPv6 服务器组 1。

### 4.2 验证步骤

1. 执行 `show running-config interface <Port.A>.1`。
2. 执行 `show running-config | include dhcpv6`。

### 4.3 预期结果

- 子接口回显包含 `dot1q termination vid 100`、`ipv6 address 2001::1/64`、`dhcpv6-server 1`。
- 全局回显包含 `dhcpv6-server 1 2001::2` 与 `dhcpv6 relay`。

### 4.4 判定标准

- 所有配置命令被接受，无 `% Invalid input`、`% Incomplete command` 等错误。
- 所有观测项均满足预期，脚本 `testHelper.result()` 为 true。
- 清理完成后无本用例残留配置。

## 5. 清理与恢复

- 删除 VLAN 子接口。
- `Port.A` 恢复 `switchport`。
- 删除 DHCPv6 服务器组与全局 DHCPv6 Relay 配置。

## 6. 备注

- 无。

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
| `0210` | | | |
