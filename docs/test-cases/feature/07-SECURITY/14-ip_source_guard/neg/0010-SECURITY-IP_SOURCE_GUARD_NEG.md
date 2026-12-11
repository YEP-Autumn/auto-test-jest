# IP Source Guard 非法 MAC 与非法 IP 绑定被拒绝

> 依据 `../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0010 | IP Source Guard 非法 MAC 与非法 IP 绑定被拒绝 | `0010-SECURITY-IP_SOURCE_GUARD_NEG.test.ts` | P1 / 功能 | 通过 |

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：IP Source Guard 非法 MAC 与非法 IP 绑定被拒绝
- 所属特性 / 分组：`07-SECURITY` / `14-ip_source_guard/neg`
- 级别 / 类型：P1 / 功能
- 执行方式：自动化脚本
- 关联：`0010-SECURITY-IP_SOURCE_GUARD_NEG.test.ts`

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

单设备 CLI 用例，无需额外拓扑；设备通过管理网或带内口登录。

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

DUTA：

```text
configure terminal
ip source binding mac bad.mac vlan 1 ip 10.0.0.2 interface ${Port.A}
ip source binding mac 0011.2233.4455 vlan 1 ip 300.1.1.1 interface ${Port.A}
end
```

### 4.2 等待

无显式等待，命令返回后直接观测。

### 4.3 观测与预期

- 非法 MAC `bad.mac` 必须返回 `% Invalid MAC address.`。
- 非法 IP `300.1.1.1` 必须返回 `% Invalid input detected at '^' marker.`。
- 两个非法绑定均不产生表项。

### 4.4 判定标准

- 非法 MAC 与非法 IP 绑定均被设备拒绝。
- `show ip source binding` 中不出现对应条目。

## 5. 清理与恢复

本用例只下发非法命令，设备拒绝后不产生配置，无需清理。

## 6. 备注

- 本用例不保存配置，仅修改运行配置并在第 5 章恢复。
- 设备能力不足时结果标记 Blocked，不误判为功能失败。

## 7. 执行结果

| 项 | 内容 |
| --- | --- |
| 执行时间 / 执行人 | 2026-12-11 |
| 结论 | `Pass` |
| 实际观测 | 非法 MAC 返回 `% Invalid MAC address.`；非法 IP 返回 `% Invalid input detected at '^' marker.`。 |
| 证据 | `/tmp/opencode/test-runs/ipsg-neg-0010.log` |
| 关联缺陷 / 需求 | |

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0010` | `Pass` | 非法 MAC 与非法 IP 均被拒绝 | `/tmp/opencode/test-runs/ipsg-neg-0010.log` |

