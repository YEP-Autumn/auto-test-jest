# ACL 规则按序号匹配，deny 后继续命中 permit 的流量转发

> 依据 `../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0040 | ACL 规则按序号匹配，deny 后继续命中 permit 的流量转发 | `0040-SECURITY-ACCESS_CONTROL_LIST_TRAFFIC.test.ts` | P1 / 功能 | 通过 |

## 1. 基本信息

- 用例编号：`0040`
- 用例标题：ACL 规则按序号匹配，deny 后继续命中 permit 的流量转发
- 所属特性 / 分组：`07-SECURITY` / `04-access_control_list/traffic`
- 级别 / 类型：P1 / 功能
- 关联功能点：ACL 规则序号匹配与 deny/permit 数据面行为
- 关联脚本：`0040-SECURITY-ACCESS_CONTROL_LIST_TRAFFIC.test.ts`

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

1. 正向 baseline：不配置 ACL，先发送 UDP 目的端口 2000 的报文，确认基线路径可转发。
2. 下发按序号匹配的 ACL：

DUTA：

```text
configure terminal
ip access-list acl_order
10 deny udp any any dst-port eq 2000
20 permit any any any
exit
interface ${Port.A}
access-group input acl_order
end
```

### 4.2 观测与预期

- 正向 baseline：ACL 生效前，UDP 目的端口 2000 的 10 个报文必须全部从 StreamPort.B 捕获到（`expected_count: 10`）。
- ACL 生效后：同一 UDP 2000 报文捕获数必须为 0；UDP 目的端口 3000 的报文继续命中 `permit any any any`，捕获数必须为 10。
- 若正向 baseline 不是 10，则判定失败，不能把“未抓到包”当作 ACL 丢弃。

### 4.3 判定标准

- 配置命令被接受，无 `% Invalid input`、`% Incomplete command` 等错误。
- 正向 baseline 10/10，deny 后 0/0，permit 流量保持 10/10。
- 清理完成后 ACL 与接口绑定均无残留。

## 5. 清理与恢复

DUTA：

```text
configure terminal
interface ${Port.A}
no access-group input
exit
no ip access-list acl_order
end
```

## 6. 备注

- 本用例为自有功能点体系中的场景，不绑定外部清单编号。

## 7. 执行结果

| 项 | 内容 |
| --- | --- |
| 执行时间 / 执行人 | 2026-12-11 |
| 结论 | `Pass` |
| 实际观测 | ACL 生效前 UDP 2000 捕获 10/10；ACL 生效后 UDP 2000 为 0/0，UDP 3000 为 10/10。 |
| 证据 | `/tmp/opencode/test-runs/acl-0040-doc.log` |

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0040` | `Pass` | 正向 10/10，deny 后 0/0，permit 10/10 | `/tmp/opencode/test-runs/acl-0040-doc.log` |
