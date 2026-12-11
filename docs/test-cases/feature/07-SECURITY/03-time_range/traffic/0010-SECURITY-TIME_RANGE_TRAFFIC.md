# time-range + ACL + QoS 组合命中后重标记并转发

> 依据 `../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0010 | time-range + ACL + QoS 组合命中后重标记并转发 | `0010-SECURITY-TIME_RANGE_TRAFFIC.test.ts` | P1 / 功能 | 通过 |

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：time-range + ACL + QoS 组合命中后重标记并转发
- 所属特性 / 分组：`07-SECURITY` / `03-time_range/traffic`
- 级别 / 类型：P1 / 功能
- 关联功能点：time-range + ACL + QoS 组合重标记与转发
- 关联脚本：`0010-SECURITY-TIME_RANGE_TRAFFIC.test.ts`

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

单设备流量用例：StreamPort.A 发流，StreamPort.B 抓包并校验 DSCP 重标记。

## 3. 预置条件

- 设备可登录并进入全局配置模式。
- 相关接口、VLAN、协议进程、ACL 处于默认状态。
- 不保存配置，仅修改运行配置。

## 4. 测试步骤与预期结果

### 4.1 配置 / 操作

DUTA：

```text
configure terminal
time-range tr_traffic
periodic 00:00 daily to 23:59
exit
ip access-list acl_traffic
10 permit udp any any time-range tr_traffic
exit
class-map type qos cm_traffic
match access-group acl_traffic
exit
policy-map type qos pm_traffic
class type qos cm_traffic
set dscp cs3
exit
exit
interface ${Port.A}
no switchport
ip address 10.0.1.1/24
service-policy type qos input pm_traffic
exit
interface ${Port.B}
no switchport
ip address 10.0.2.1/24
exit
arp 10.0.2.10 2.2.2
end
```

### 4.2 等待与观测

- DUTA：轮询 `show interface PortA` / `show interface PortB`，状态应为 `UP`（超时 10 秒）。
- DUTA：轮询 `show ip arp`，应包含静态 ARP `10.0.2.10`（超时 30 秒）。
- 从 StreamPort.A 发送 10 个 UDP 报文，原始 DSCP 为 40；StreamPort.B 必须捕获 10 个 DSCP 为 CS3（ToS 96）的报文。
- 若捕获数为 0 或 DSCP 未重标记，则判定失败。

### 4.3 判定标准

- 配置命令被接受，无 `% Invalid input`、`% Incomplete command` 等错误。
- 接口 UP、ARP 就绪，10/10 报文命中 time-range + ACL + QoS 并重标记为 CS3。
- 清理完成后 time-range、ACL、class-map、policy-map、接口策略和 ARP 均无残留。

## 5. 清理与恢复

DUTA：

```text
configure terminal
interface ${Port.A}
no service-policy type qos input
no ip address
switchport
exit
interface ${Port.B}
no ip address
switchport
exit
no arp 10.0.2.10
no policy-map pm_traffic
no class-map cm_traffic
no ip access-list acl_traffic
no time-range tr_traffic
end
```

## 6. 备注

- 本用例为自有功能点体系中的场景，不绑定外部清单编号。

## 7. 执行结果

| 项 | 内容 |
| --- | --- |
| 执行时间 / 执行人 | 2026-12-11 |
| 结论 | `Pass` |
| 实际观测 | 接口 UP、ARP 就绪；10 个 UDP 报文全部重标记为 CS3 并从 StreamPort.B 捕获。 |
| 证据 | `/tmp/opencode/test-runs/time-range-0010.log` |

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0010` | `Pass` | 10/10 报文 DSCP 重标记为 CS3 | `/tmp/opencode/test-runs/time-range-0010.log` |
