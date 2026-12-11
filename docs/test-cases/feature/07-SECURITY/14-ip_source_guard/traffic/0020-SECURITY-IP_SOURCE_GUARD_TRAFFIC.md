# IP Source Guard 放行与静态绑定匹配的报文

> 依据 `../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0020 | IP Source Guard 放行与静态绑定匹配的报文 | `0020-SECURITY-IP_SOURCE_GUARD_TRAFFIC.test.ts` | P1 / 功能 | 通过 |

## 1. 基本信息

- 用例编号：`0020`
- 用例标题：IP Source Guard 放行与静态绑定匹配的报文
- 所属特性 / 分组：`07-SECURITY` / `14-ip_source_guard/traffic`
- 级别 / 类型：P1 / 功能
- 关联功能点：IP Source Guard 放行匹配静态绑定的报文
- 关联脚本：`0020-SECURITY-IP_SOURCE_GUARD_TRAFFIC.test.ts`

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

单设备流量用例：StreamPort.A 发流，StreamPort.B 抓包计数。

## 3. 预置条件

- 设备可登录并进入全局配置模式。
- 相关接口、VLAN、协议进程、ACL 处于默认状态。
- 不保存配置，仅修改运行配置。

## 4. 测试步骤与预期结果

### 4.1 配置 / 操作

DUTA：

```text
configure terminal
interface ${Port.A}
ip verify source ip-mac
exit
ip source binding mac 0011.2233.4455 vlan 1 ip 10.0.0.2 interface ${Port.A}
end
```

构造与绑定匹配的报文：源 MAC `0011.2233.4455`、源 IP `10.0.0.2`，从 StreamPort.A 发送 10 个。

### 4.2 观测与预期

- StreamPort.B 必须捕获到全部 10 个报文。
- 报文源 MAC/IP 与 IPSG 静态绑定一致，不能被丢弃。
- 捕获数不是 10 时判定失败。

### 4.3 判定标准

- 配置命令被接受，无 `% Invalid input`、`% Incomplete command` 等错误。
- 匹配静态绑定的报文 10/10 转发。
- 清理完成后静态绑定与端口 IPSG 配置均无残留。

## 5. 清理与恢复

DUTA：

```text
configure terminal
interface ${Port.A}
no ip verify source
exit
no ip source binding mac 0011.2233.4455 vlan 1 ip 10.0.0.2 interface ${Port.A}
end
```

## 6. 备注

- 本用例为自有功能点体系中的场景，不绑定外部清单编号。

## 7. 执行结果

| 项 | 内容 |
| --- | --- |
| 执行时间 / 执行人 | 2026-12-11 |
| 结论 | `Pass` |
| 实际观测 | 与静态绑定匹配的 10 个报文全部从 StreamPort.B 捕获。 |
| 证据 | `/tmp/opencode/test-runs/ipsg-0020.log` |

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0020` | `Pass` | 匹配绑定报文 10/10 转发 | `/tmp/opencode/test-runs/ipsg-0020.log` |
