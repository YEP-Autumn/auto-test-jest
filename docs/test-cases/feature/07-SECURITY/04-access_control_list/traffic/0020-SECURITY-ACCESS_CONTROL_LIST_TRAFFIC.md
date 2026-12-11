# ACL deny 规则命中后 IPv4 流量被丢弃

> 依据 `../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0020 | ACL deny 规则命中后 IPv4 流量被丢弃 | `0020-SECURITY-ACCESS_CONTROL_LIST_TRAFFIC.test.ts` | P1 / 功能 | 通过 |

## 1. 基本信息

- 用例编号：`0020`
- 用例标题：ACL deny 规则命中后 IPv4 流量被丢弃
- 所属特性 / 分组：`07-SECURITY` / `04-access_control_list`
- 级别 / 类型：P1 / 功能
- 执行方式：自动化脚本
- 关联：`0020-SECURITY-ACCESS_CONTROL_LIST_TRAFFIC.test.ts`

### 1.1 标准依据

| 标准 / 文档 | 条款 | 本用例验证的要求 |
| --- | --- | --- |
| 设备配置指导 | 07-SECURITY 安全性对应章节 | 配置命令可执行、回显符合预期 |
| 设备命令参考 | 对应命令章节 | 命令参数、显示与删除行为正确 |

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

## 3. 预置条件

### 3.1 协议基线参数

| 参数 | 取值 | 说明 |
| --- | --- | --- |
| 定时器 | 设备默认值 | 脚本另有说明时以脚本为准 |
| 端口 | 脚本中的逻辑端口 | 执行前替换为实际接口名 |

### 3.2 初始状态

- 相关接口、VLAN、协议进程、ACL、QoS 对象处于默认状态。
- 设备可通过 Telnet/SSH 登录，并可进入全局配置模式。
- 用例结束后按第 5 章清理现场。

## 4. 测试步骤与预期结果

### 4.1 配置 / 操作

1. 正向 baseline：不配置 ACL，先让 `StreamPort.A -> PortA -> DUTA -> PortB -> StreamPort.B` 的二层路径转发同一报文。
2. 再下发 deny ACL：

DUTA：

```text
configure terminal
ip access-list TC_ACL_TRAFFIC_DENY
10 deny any any any
exit
interface ${Port.A}
access-group input TC_ACL_TRAFFIC_DENY
end
```

### 4.2 等待

无固定等待；报文以 `STEP` 模式发送 10 个，发送完成后由 checker 停止抓包并计数。

### 4.3 观测与预期

- 正向 baseline：`StreamPort.B` 必须捕获到全部 10 个报文（`expected_count: 10`）。
- 下发 deny ACL 后：同一报文再次发送 10 个，`StreamPort.B` 捕获数必须为 0。
- 若正向 baseline 不是 10，则判定失败，不能把“未抓到包”当作 ACL 丢弃。

### 4.4 判定标准

- 所有配置命令被接受，无 `% Invalid input`、`% Incomplete command` 等错误。
- 正向 baseline 为 10、ACL 生效后为 0，脚本 `testHelper.result()` 为 true。
- 清理完成后无本用例残留配置。

## 5. 清理与恢复

DUTA：

```text
configure terminal
interface ${Port.A}
no access-group input
exit
no ip access-list TC_ACL_TRAFFIC_DENY
end
```

## 6. 备注

- 本用例不保存配置，仅修改运行配置并在第 5 章恢复。
- 设备能力不足时结果标记 Blocked，不误判为功能失败。

## 7. 执行结果

| 项 | 内容 |
| --- | --- |
| 执行时间 / 执行人 | 2026-12-11 |
| 结论 | `Pass` |
| 实际观测 | ACL 生效前捕获 10/10；ACL 生效后捕获 0/0。 |
| 证据 | `/tmp/opencode/test-runs/acl-traffic-0020-doc.log` |
| 关联缺陷 / 需求 | |

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0020` | `Pass` | 正向 10/10，deny 后 0/0 | `/tmp/opencode/test-runs/acl-traffic-0020-doc.log` |

