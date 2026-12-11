# 未使能 DHCP Snooping 时 DHCP OFFER 正常从其他端口转发

> 依据 `../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0010 | 未使能 DHCP Snooping 时 DHCP OFFER 正常从其他端口转发 | `0010-SECURITY-DHCP_SNOOPING_TRAFFIC.test.ts` | P1 / 功能 | 通过 |

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：未使能 DHCP Snooping 时 DHCP OFFER 正常从其他端口转发
- 所属特性 / 分组：`07-SECURITY` / `13-dhcp_snooping/traffic`
- 级别 / 类型：P1 / 功能
- 关联功能点：DHCP Snooping 未使能时的 DHCP OFFER 转发基线
- 关联脚本：`0010-SECURITY-DHCP_SNOOPING_TRAFFIC.test.ts`

### 1.1 标准依据

| 标准 / 文档 | 条款 | 本用例验证的要求 |
| --- | --- | --- |
| 设备配置指导 | 对应特性章节 | 配置命令可执行、回显符合预期 |
| 设备命令参考 | 对应命令章节 | 参数校验、显示与删除行为正确 |

### 1.2 能力前提

| 项 | 要求 | 说明 |
| --- | --- | --- |
| 设备 profile | `default` | 特性在当前 profile 可用 |
| 端口形态 | 脚本使用的逻辑端口可用 | 端口能力不足时标记 Blocked |
| 软件版本 | 接受本用例命令 | 不支持时标记 Blocked |

## 2. 组网与拓扑

```text
 *
 *                          +--------+
 *  StreamPort.A <=> PortA--|  DUTA  |--PortB <=> StreamPort.B
 *                          +--------+
```

单设备流量用例：StreamPort.A 发送 DHCP OFFER，StreamPort.B 抓包计数。

## 3. 预置条件

- 设备可登录并进入全局配置模式。
- 相关接口、VLAN、协议进程、ACL 处于默认状态。
- 不保存配置，仅修改运行配置。

## 4. 测试步骤与预期结果

### 4.1 配置 / 操作

- 本用例是“未使能 DHCP Snooping”的转发基线，不修改设备配置。
- 构造 DHCP OFFER：Ethernet 广播、IPv4 广播 `255.255.255.255`、UDP `67 -> 68`，DHCP 负载中 `BOOTREPLY`、option 53 = 2。
- 从 StreamPort.A 以 STEP 模式发送 10 个 OFFER。

### 4.2 观测与预期

- StreamPort.B 必须捕获到全部 10 个 DHCP OFFER。
- 捕获报文应保持 UDP 67/68 与 DHCP OFFER 负载；捕获数为 0 或不足 10 时判定失败。
- 本用例不验证 Snooping 丢弃，只建立“未使能时可正常转发”的正向基线。

### 4.3 判定标准

- 设备未配置 DHCP Snooping，OFFER 从 PortA 正常转发到 PortB。
- StreamPort.B 捕获数为 10/10。
- 用例不产生设备配置，无残留。

## 5. 清理与恢复

本用例不修改设备配置，无需清理命令。若环境异常中断，确认未残留 `ip dhcp snooping` 相关配置即可。

## 6. 备注

- 本用例为自有功能点体系中的场景，不绑定外部清单编号。

## 7. 执行结果

| 项 | 内容 |
| --- | --- |
| 执行时间 / 执行人 | 2026-12-11 |
| 结论 | `Pass` |
| 实际观测 | 未使能 DHCP Snooping 时，10 个 DHCP OFFER 全部从 StreamPort.B 捕获。 |
| 证据 | `/tmp/opencode/test-runs/dhcp-snooping-0010.log` |

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0010` | `Pass` | DHCP OFFER 10/10 转发 | `/tmp/opencode/test-runs/dhcp-snooping-0010.log` |
