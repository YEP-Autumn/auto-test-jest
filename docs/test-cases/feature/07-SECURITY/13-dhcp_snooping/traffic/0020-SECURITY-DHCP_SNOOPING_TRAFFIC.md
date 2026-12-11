# DHCP Snooping 在非信任端口丢弃 DHCP OFFER

> 依据 `../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0020 | DHCP Snooping 在非信任端口丢弃 DHCP OFFER | `0020-SECURITY-DHCP_SNOOPING_TRAFFIC.test.ts` | P1 / 功能 | 通过 |

## 1. 基本信息

- 用例编号：`0020`
- 用例标题：DHCP Snooping 在非信任端口丢弃 DHCP OFFER
- 所属特性 / 分组：`07-SECURITY` / `13-dhcp_snooping/traffic`
- 级别 / 类型：P1 / 功能
- 关联功能点：DHCP Snooping 非信任端口丢弃 OFFER
- 关联脚本：`0020-SECURITY-DHCP_SNOOPING_TRAFFIC.test.ts`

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

1. 建立 VLAN 2 与基线端口，并开启 DHCP 服务：

DUTA：

```text
configure terminal
vlan database
vlan 2
exit
interface ${Port.A}
switchport mode access
switchport access vlan 2
exit
interface ${Port.B}
switchport mode access
switchport access vlan 2
exit
service dhcp enable
end
```

2. 正向 baseline：DHCP Snooping 生效前，发送 10 个 DHCP OFFER，确认可转发。
3. 再使能 DHCP Snooping：

```text
configure terminal
dhcp snooping verify mac-address
dhcp snooping
dhcp snooping vlan 2
end
```

### 4.2 观测与预期

- 正向 baseline：Snooping 生效前，StreamPort.B 必须捕获全部 10 个 DHCP OFFER（`expected_count: 10`）。
- Snooping 生效后：同一 DHCP OFFER 再次发送 10 个，非信任端口入方向必须丢弃，StreamPort.B 捕获数为 0。
- 若正向 baseline 不是 10，则判定失败，不能把“未抓到包”当作 Snooping 丢弃。

### 4.3 判定标准

- 配置命令被接受，无 `% Invalid input`、`% Incomplete command` 等错误。
- 正向 baseline 10/10，Snooping 生效后为 0/0。
- 清理完成后 VLAN、Snooping 与接口绑定均无残留。

## 5. 清理与恢复

DUTA：

```text
configure terminal
no dhcp snooping vlan 2
no dhcp snooping
no dhcp snooping verify mac-address
service dhcp disable
interface ${Port.A}
no switchport access vlan
switchport mode access
exit
interface ${Port.B}
no switchport access vlan
switchport mode access
exit
vlan database
no vlan 2
exit
end
```

## 6. 备注

- 本用例为自有功能点体系中的场景，不绑定外部清单编号。

## 7. 执行结果

| 项 | 内容 |
| --- | --- |
| 执行时间 / 执行人 | 2026-12-11 |
| 结论 | `Pass` |
| 实际观测 | Snooping 生效前捕获 10/10；Snooping 生效后捕获 0/0。 |
| 证据 | `/tmp/opencode/test-runs/dhcp-snooping-0020b.log` |

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0020` | `Pass` | 正向 10/10，Snooping 后 0/0 | `/tmp/opencode/test-runs/dhcp-snooping-0020b.log` |
