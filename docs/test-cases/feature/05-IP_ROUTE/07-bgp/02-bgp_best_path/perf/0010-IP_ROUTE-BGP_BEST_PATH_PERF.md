# BGP 前缀从配置完成到进入最优路径的收敛时间小于 10s

> 本文依据 `docs/spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0010 | BGP 前缀从配置完成到进入最优路径的收敛时间小于 10s | `0010-IP_ROUTE-BGP_BEST_PATH_PERF.test.ts` | P2 / 性能 | Pass |

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：BGP 前缀从配置完成到进入最优路径的收敛时间小于 10s
- 所属特性 / 分组：`05-IP_ROUTE` / `07-bgp` / `02-bgp_best_path`
- 级别 / 类型：P2 / 性能
- 执行方式：自动化脚本
- 关联：`test/feature/05-IP_ROUTE/07-bgp/02-bgp_best_path/perf/`

### 1.1 标准依据

| 标准 / 文档 | 条款 | 本用例验证的要求 |
| --- | --- | --- |
| RFC 4271 | BGP FSM / Update | BGP 邻居建立与前缀安装的收敛时间 |
| 设备配置指导 | BGP 基础配置 | 单跳 eBGP 前缀通告 |
| 设备命令参考 | `show ip bgp` | 前缀进入 best path 的观测面 |

### 1.2 能力前提

| 项 | 要求 | 说明 |
| --- | --- | --- |
| 设备 profile | `default` / `mpls` 均可 | 只使用 IPv4 BGP |
| 端口形态 | 两台设备，至少一个三层互联口 | 建立单跳 eBGP |
| 测试仪端口 | 不需要 | 纯控制面性能基线 |

## 2. 组网与拓扑

```text
  StreamPort.A <=> PortD--+--------+                   +--------+
                          |        |--PortA <=> PortA--|        |
                          |  DUTA  |                   |  DUTB  |
                          |        |--PortC <=> PortC--|        |
                          +--------+                   +--------+
```

本用例只使用 DUTA/DUTB 的 PortA 建立一条 eBGP 会话。

## 3. 预置条件

- DUTA PortA `10.0.12.1/24`，AS 65001。
- DUTB PortA `10.0.12.2/24`，AS 65002，`loopback1 203.0.113.1/32`。
- 初始无 BGP 65001/65002 进程。

## 4. 测试步骤与预期结果

### 4.1 配置

```text
DUTA:
configure terminal
interface <PortA>
 no switchport
 ip address 10.0.12.1/24
exit
router bgp 65001
 neighbor 10.0.12.2 remote-as 65002
end

DUTB:
configure terminal
interface <PortA>
 no switchport
 ip address 10.0.12.2/24
exit
interface loopback1
 ip address 203.0.113.1/32
exit
router bgp 65002
 neighbor 10.0.12.1 remote-as 65001
 network 203.0.113.1/32
end
```

### 4.2 测量与判定

- 在 BGP 配置开始前记录 `Date.now()`。
- 轮询 `show ip bgp 203.0.113.1/32`，直到输出包含 `203.0.113.1/32` 且带 `best`。
- 计算耗时并输出 `BGP best-path convergence: <ms> ms`。
- 判定：耗时 < 10000 ms。

### 4.3 判定标准

- 前缀进入 best path。
- 收敛时间低于 10s 保守基线。

## 5. 清理与恢复

DUTA/DUTB 删除 BGP 进程、loopback1，并将 PortA 恢复为二层口。

## 6. 备注

- 该用例是 perf 基线，不依赖流量仪；后续可按 profile/版本收紧阈值或记录趋势。
- 当前实测约 6.9s，低于 10s 基线。

## 7. 执行结果

| 项 | 内容 |
| --- | --- |
| 执行时间 / 执行人 | 2026-12-11 |
| 结论 | `Pass` |
| 实际观测 | `BGP best-path convergence: 6884 ms` |
| 证据 | `Test Suites: 1 passed, 1 tests passed` |
| 关联缺陷 / 需求 | 诊断报告 P2：perf 用例为 0 |
