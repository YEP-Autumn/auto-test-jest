# VLAN MAC 数量达到上限后丢弃后续报文

> 依据 `../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0010 | VLAN MAC 数量达到上限后丢弃后续报文 | `0010-SECURITY-VLAN_SECURITY_TRAFFIC.test.ts` | P1 / 功能 | 通过 |

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：VLAN MAC 数量达到上限后丢弃后续报文
- 所属特性 / 分组：`07-SECURITY` / `02-vlan_security/traffic`
- 级别 / 类型：P1 / 功能
- 关联功能点：VLAN MAC 数量限制与超限丢弃行为
- 关联脚本：`0010-SECURITY-VLAN_SECURITY_TRAFFIC.test.ts`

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

单设备流量用例：StreamPort.A 发流，StreamPort.B 抓包计数；无需额外设备。

## 3. 预置条件

- 设备可登录并进入全局配置模式。
- 相关接口、VLAN、协议进程、ACL 处于默认状态。
- 不保存配置，仅修改运行配置。

## 4. 测试步骤与预期结果

### 4.1 配置 / 操作

```text
configure terminal
vlan database
vlan 2
vlan 2 mac-limit maximum 1
vlan 2 mac-limit action discard
exit
interface ${Port.A}
switchport mode access
switchport access vlan 2
exit
interface ${Port.B}
switchport mode access
switchport access vlan 2
end
```

### 4.2 观测与预期

- 首个 MAC `0011.2233.4401` 发送 5 个报文：`StreamPort.B` 至少捕获 1 个，证明基线路径可转发；随后 `show mac address-table address 0011.2233.4401` 必须看到该 MAC 已学习。
- 第二个 MAC `0011.2233.4402` 发送 10 个报文：VLAN MAC 上限为 1 且动作为 discard，`StreamPort.B` 捕获数必须为 0。
- 不能把“首个 MAC 未抓到任何报文”当作基线；baseline 为 0 时判定失败。

### 4.3 判定标准

- 配置命令被接受，无 `% Invalid input`、`% Incomplete command` 等错误。
- 首个 MAC 已学习且至少转发 1 个报文；第二个 MAC 捕获数为 0。
- 清理完成后 VLAN、MAC limit 与接口绑定均无残留。

## 5. 清理与恢复

DUTA：

```text
configure terminal
vlan database
no vlan 2 mac-limit action
no vlan 2 mac-limit maximum
no vlan 2
exit
interface ${Port.A}
no switchport access vlan
switchport mode access
exit
interface ${Port.B}
no switchport access vlan
switchport mode access
end
```

## 6. 备注

- 本用例为自有功能点体系中的场景，不绑定外部清单编号。

## 7. 执行结果

| 项 | 内容 |
| --- | --- |
| 执行时间 / 执行人 | 2026-12-11 |
| 结论 | `Pass` |
| 实际观测 | 首个 MAC 捕获 1 个并出现在 MAC 表；第二个 MAC 捕获 0 个。 |
| 证据 | `/tmp/opencode/test-runs/vlan-security-0010b.log` |

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0010` | `Pass` | 首个 MAC 1 个（>0）且已学习；第二个 MAC 0 个 | `/tmp/opencode/test-runs/vlan-security-0010b.log` |
