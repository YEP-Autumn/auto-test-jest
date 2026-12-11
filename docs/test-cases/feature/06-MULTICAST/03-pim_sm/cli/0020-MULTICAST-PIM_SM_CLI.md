# PIM-SM 支持 sparse-mode、hello 间隔、DR 优先级与 RP 配置

> 依据 `../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0020 | PIM-SM 支持 sparse-mode、hello 间隔、DR 优先级与 RP 配置 | `0020-MULTICAST-PIM_SM_CLI.test.ts` | P1 / 功能 | 待执行 |

## 1. 基本信息

- 用例编号：`0020`
- 用例标题：PIM-SM 支持 sparse-mode、hello 间隔、DR 优先级与 RP 配置
- 所属特性 / 分组：`06-MULTICAST` / `03-pim_sm`
- 级别 / 类型：P1 / 功能
- 执行方式：自动化脚本
- 关联：`0020-MULTICAST-PIM_SM_CLI.test.ts`

### 1.1 标准依据

| 标准 / 文档 | 条款 | 本用例验证的要求 |
| --- | --- | --- |
| 设备配置指导 | 06-MULTICAST 组播对应章节 | 配置命令可执行、回显符合预期 |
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

### 4.1 配置

DUTA：

```text
configure terminal
ip multicast-routing
interface ${Port.A}
no switchport
ip address 10.91.0.1/24
ip pim sparse-mode
ip pim hello-interval 20
ip pim dr-priority 10
exit
ip pim rp-address 10.91.0.2
ip pim spt-switch-threshold infinity
end
```

### 4.2 等待

无显式等待，命令返回后直接观测。

### 4.3 观测与预期

- DUTA：执行 `show running-config | include pim`，回显应匹配 `ip pim hello-interval 20 / ip pim dr-priority 10 / ip pim sparse-mode / ip pim rp-address 10.91.0.2 / ip pim spt-switch-threshold infinity`。

### 4.4 判定标准

- 所有配置命令被接受，无 `% Invalid input`、`% Incomplete command` 等错误。
- 所有观测项均满足预期，脚本 `testHelper.result()` 为 true。
- 清理完成后无本用例残留配置。

## 5. 清理与恢复

DUTA：

```text
configure terminal
no ip pim spt-switch-threshold infinity
no ip pim rp-address 10.91.0.2
interface ${Port.A}
no ip pim dr-priority
no ip pim hello-interval
no ip pim sparse-mode
no ip address
switchport
exit
no ip multicast-routing
end
```

## 6. 备注

- 本用例不保存配置，仅修改运行配置并在第 5 章恢复。
- 设备能力不足时结果标记 Blocked，不误判为功能失败。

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
| `0030` | | | |

