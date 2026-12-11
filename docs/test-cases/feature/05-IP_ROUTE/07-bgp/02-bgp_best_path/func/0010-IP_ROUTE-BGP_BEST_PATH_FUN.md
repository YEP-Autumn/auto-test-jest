# BGP 同一前缀两条路径时优选 local-preference 更高的路径

> 本文依据 `docs/spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0010 | BGP 同一前缀两条路径时优选 local-preference 更高的路径 | `0010-IP_ROUTE-BGP_BEST_PATH_FUN.test.ts` | P1 / 功能 | Pass |

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：BGP 同一前缀两条路径时优选 local-preference 更高的路径
- 所属特性 / 分组：`05-IP_ROUTE` / `07-bgp` / `02-bgp_best_path`
- 级别 / 类型：P1 / 功能
- 执行方式：自动化脚本
- 关联：`test/feature/05-IP_ROUTE/07-bgp/02-bgp_best_path/func/`

### 1.1 标准依据

| 标准 / 文档 | 条款 | 本用例验证的要求 |
| --- | --- | --- |
| RFC 4271 | 9.1.2.1 | BGP 最优路径选择中 local-preference 优先于 AS-path 等属性 |
| 设备配置指导 | BGP 路由策略章节 | 通过 route-map 设置/匹配 local-preference |
| 设备命令参考 | `show ip bgp`、`show ip bgp neighbors` | BGP 表、最优标记与邻居 FSM 状态显示正确 |

### 1.2 能力前提

| 项 | 要求 | 说明 |
| --- | --- | --- |
| 设备 profile | `default` / `mpls` 均可 | 本用例只使用 IPv4 BGP |
| 端口形态 | 两台设备，至少两个三层互联口 | 建立两条 BGP 会话 |
| 软件版本 | 支持 route-map `set local-preference` | 不支持时标记 Blocked |

## 2. 组网与拓扑

```text
  StreamPort.A <=> PortD--+--------+                   +--------+
                          |        |--PortA <=> PortA--|        |
                          |  DUTA  |                   |  DUTB  |
                          |        |--PortC <=> PortC--|        |
                          +--------+                   +--------+
```

- DUTA：AS 65001，两个 eBGP 邻居 `10.0.12.2`、`10.0.23.2`，分别应用入方向 route-map `LP200`、`LP100`。
- DUTB：AS 65002，两个 eBGP 邻居 `10.0.12.1`、`10.0.23.1`，通过 loopback1 通告 `203.0.113.1/32`。

## 3. 预置条件

- DUTA/DUTB 的 PortA、PortC 均为三层口，地址分别为：
  - `10.0.12.1/24` ↔ `10.0.12.2/24`
  - `10.0.23.1/24` ↔ `10.0.23.2/24`
- DUTB 配置 `loopback1 203.0.113.1/32` 并在 BGP 中 `network 203.0.113.1/32`。
- 初始无 BGP 65001/65002 进程、无 `LP200`/`LP100` route-map。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
interface <PortA>
 no switchport
 ip address 10.0.12.1/24
exit
interface <PortC>
 no switchport
 ip address 10.0.23.1/24
exit
route-map LP200 permit 10
 set local-preference 200
exit
route-map LP100 permit 10
 set local-preference 100
exit
router bgp 65001
 neighbor 10.0.12.2 remote-as 65002
 neighbor 10.0.12.2 route-map LP200 in
 neighbor 10.0.23.2 remote-as 65002
 neighbor 10.0.23.2 route-map LP100 in
end
```

DUTB：

```text
configure terminal
interface <PortA>
 no switchport
 ip address 10.0.12.2/24
exit
interface <PortC>
 no switchport
 ip address 10.0.23.2/24
exit
interface loopback1
 ip address 203.0.113.1/32
exit
router bgp 65002
 neighbor 10.0.12.1 remote-as 65001
 neighbor 10.0.23.1 remote-as 65001
 network 203.0.113.1/32
end
```

### 4.2 观测与预期

| 观测命令 | 预期 |
| --- | --- |
| `show ip bgp neighbors 10.0.12.2` | `BGP state = Established` |
| `show ip bgp neighbors 10.0.23.2` | `BGP state = Established` |
| `show ip bgp 203.0.113.1/32` | 两条路径；`10.0.12.2` 的 localpref 为 200 且标记 `best`，`10.0.23.2` 的 localpref 为 100 |
| `show ip bgp` | `*> 10.0.12.2` 为该前缀的最优路径 |

### 4.3 判定标准

- 两条 BGP 会话均 Established，且检查锚定到具体 neighbor 地址。
- BGP 表同时存在 localpref 200 / 100 两条路径。
- 最优路径为 localpref 200 的 `10.0.12.2`，`show ip bgp` 中带 `*>` 标记。

## 5. 清理与恢复

DUTA/DUTB 删除 BGP 进程、route-map、loopback1，并将 PortA/PortC 恢复为二层口。

## 6. 备注

- 本用例只验证 best-path 的 local-preference 规则；AS-path、MED、Origin 等规则可作为后续矩阵扩展。
- 两条会话使用 eBGP，local-preference 由 DUTA 入方向 route-map 设置，避免 iBGP 路由反射/通告限制。

## 7. 执行结果

| 项 | 内容 |
| --- | --- |
| 执行时间 / 执行人 | 2026-12-11 |
| 结论 | `Pass` |
| 实际观测 | 两条会话 Established；`show ip bgp 203.0.113.1/32` 显示 localpref 200/100 两条路径，`*>` 指向 `10.0.12.2` |
| 证据 | `Test Suites: 1 passed, 1 tests passed` |
| 关联缺陷 / 需求 | 诊断报告 P1：BGP best-path/FSM 缺失 |
