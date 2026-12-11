# IPFIX 对入接口流量采样并向 Collector 发送流记录

> 依据 `../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0010 | IPFIX 对入接口流量采样并向 Collector 发送流记录 | `0010-NETWORK_MANAGEMENT-IPFIX_TRAFFIC.test.ts` | P1 / 功能 | 通过 |

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：IPFIX 对入接口流量采样并向 Collector 发送流记录
- 所属特性 / 分组：`09-NETWORK_MANAGEMENT` / `10-ipfix`
- 级别 / 类型：P1 / 功能
- 关联功能点：`F-NET-NETWORK_MANAGEMENT_IPFIX-0080`（09-NETWORK_MANAGEMENT/10-ipfix）
- 关联脚本：`0010-NETWORK_MANAGEMENT-IPFIX_TRAFFIC.test.ts`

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

单设备 CLI 用例，无需额外拓扑；设备通过管理网或带内口登录。

## 3. 预置条件

- 设备可登录并进入全局配置模式。
- 相关接口、VLAN、协议进程、ACL 处于默认状态。
- 不保存配置，仅修改运行配置。

## 4. 测试步骤与预期结果

### 4.1 配置 / 操作

```text
configure terminal
ipfix recorder rec1
match ipv4 source address
match ipv4 destination address
match transport source-port
match transport destination-port
collect counter bytes
collect counter packets
exit
ipfix sampler smp1
ipfix exporter exp1
destination 10.0.2.10
source interface PortB
flow data timeout 1
template data timeout 1
event flow start
event flow end timeout
ipfix monitor mon1
recorder rec1
exporter exp1
interface PortA
no switchport
ip address 10.0.1.1/24
ipfix monitor input mon1 sampler smp1
interface PortB
ip address 10.0.2.1/24
arp 10.0.2.10 2.2.2
end
no arp 10.0.2.10
no ipfix monitor input
no ip address
switchport
no ipfix monitor mon1
no ipfix exporter exp1
no ipfix sampler smp1
no ipfix recorder rec1
```

### 4.2 观测与预期

命令输出匹配用例断言中的预期结果。

### 4.3 判定标准

- 正向用例：命令被接受，查询/显示结果与预期一致。
- 负向用例：非法参数被设备拒绝，且不产生残留配置。
- 用例结束后按第 5 章清理现场。

## 5. 清理与恢复

脚本在 `CleanConfig` / `safeExec` 中删除本用例创建的配置；如异常中断，按 4.1 中的命令逐条 `no` 删除。

## 6. 备注

- 本用例为自有功能点体系中的场景，不绑定外部清单编号。
