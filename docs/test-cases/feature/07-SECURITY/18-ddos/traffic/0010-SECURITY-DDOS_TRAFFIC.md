# ICMP 泛洪超过阈值后 DDoS 拦截统计增加

> 依据 `../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0010 | ICMP 泛洪超过阈值后 DDoS 拦截统计增加 | `0010-SECURITY-DDOS_TRAFFIC.test.ts` | P1 / 功能 | 通过 |

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：ICMP 泛洪超过阈值后 DDoS 拦截统计增加
- 所属特性 / 分组：`07-SECURITY` / `18-ddos/traffic`
- 级别 / 类型：P1 / 功能
- 关联功能点：ICMP 泛洪 DDoS 拦截统计
- 关联脚本：`0010-SECURITY-DDOS_TRAFFIC.test.ts`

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

单设备流量用例：StreamPort.A 发送 ICMP 泛洪，统计通过 `show ip-intercept statistics` 计数器增量判定。

## 3. 预置条件

- 设备可登录并进入全局配置模式。
- 相关接口、VLAN、协议进程、ACL 处于默认状态。
- 不保存配置，仅修改运行配置。

## 4. 测试步骤与预期结果

### 4.1 配置 / 操作

DUTA：

```text
configure terminal
ip icmp intercept maxcount 100
interface ${Port.A}
no switchport
ip address 192.168.10.1/24
end
```

- 等待 PortA 状态为 `UP`（超时 10 秒）。
- 读取发送前 `show ip-intercept statistics` 中的 `Resist ICMP Flood packets number` 作为 baseline。
- 从 StreamPort.A 发送 300 个 ICMP Echo 报文。

### 4.2 观测与预期

- `show ip-intercept statistics` 的 `Resist ICMP Flood packets number` 必须大于发送前 baseline。
- 脚本采用计数器增量判据（`design:counter-baseline`），不依赖 StreamPort.B 报文捕获。
- 30 次轮询（每次 200ms）内计数未增加时判定失败。

### 4.3 判定标准

- 配置命令被接受，PortA 状态为 UP。
- ICMP 泛洪后 DDoS 拦截计数增加。
- 清理完成后接口地址与 `ip icmp intercept` 配置均无残留。

## 5. 清理与恢复

DUTA：

```text
configure terminal
interface ${Port.A}
no ip address
switchport
exit
no ip icmp intercept
end
```

## 6. 备注

- 本用例为自有功能点体系中的场景，不绑定外部清单编号。

## 7. 执行结果

| 项 | 内容 |
| --- | --- |
| 执行时间 / 执行人 | 2026-12-11 |
| 结论 | `Pass` |
| 实际观测 | 发送 300 个 ICMP Echo 后，Resist ICMP Flood packets number 相对 baseline 增加。 |
| 证据 | `/tmp/opencode/test-runs/ddos-0010.log` |

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0010` | `Pass` | DDoS 拦截计数增加 | `/tmp/opencode/test-runs/ddos-0010.log` |
