# BGP 同一前缀两条路径时优选 local-preference 更高的路径

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：BGP 同一前缀两条路径时优选 local-preference 更高的路径
- 所属特性 / 分组：`05-IP_ROUTE` / `07-bgp` / `02-bgp_best_path`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default` / `mpls` 均可 |
| 软件版本 | 支持 route-map `set local-preference` |
| License | 无 |
| 端口数量 | 两台设备，至少两个三层互联口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
  StreamPort.A <=> PortD--+--------+                   +--------+
                          |        |--PortA <=> PortA--|        |
                          |  DUTA  |                   |  DUTB  |
                          |        |--PortC <=> PortC--|        |
                          +--------+                   +--------+
```

  StreamPort.A <=> PortD--+--------+                   +--------+
                          +--------+                   +--------+
- DUTA：AS 65001，两个 eBGP 邻居 `10.0.12.2`、`10.0.23.2`，分别应用入方向 route-map `LP200`、`LP100`。
- DUTB：AS 65002，两个 eBGP 邻居 `10.0.12.1`、`10.0.23.1`，通过 loopback1 通告 `203.0.113.1/32`。

## 3. 预置条件

### 3.1 初始状态

- 初始状态：接口和业务配置处于默认状态

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
interface PortA
 no switchport
 ip address 10.0.12.1/24
exit
interface PortC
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
interface PortA
 no switchport
 ip address 10.0.12.2/24
exit
interface PortC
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

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 配置 | 下发配置 | 按 4.1 执行 | 命令均被接受 |
| 观测 | `show ip bgp`、`show ip bgp neighbors` | `show ip bgp`、`show ip bgp neighbors` | 见 4.4 判据 |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 功能面 | `show ip bgp`、`show ip bgp neighbors` | 两条 BGP 会话均 Established，且检查锚定到具体 neighbor 地址；BGP 表同时存在 localpref 200 / 100 两条路径；最优路径为 localpref 200 的 `10.0.12.2`，`show ip bgp` 中带 `*>` 标记 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

判定规则：

- 两条 BGP 会话均 Established，且检查锚定到具体 neighbor 地址。
- BGP 表同时存在 localpref 200 / 100 两条路径。
- 最优路径为 localpref 200 的 `10.0.12.2`，`show ip bgp` 中带 `*>` 标记。

补充说明：

- 本用例只验证 best-path 的 local-preference 规则；AS-path、MED、Origin 等规则可作为后续矩阵扩展。
- 两条会话使用 eBGP，local-preference 由 DUTA 入方向 route-map 设置，避免 iBGP 路由反射/通告限制。

## 5. 清理

DUTA/DUTB 删除 BGP 进程、route-map、loopback1，并将 PortA/PortC 恢复为二层口。

## 6. 执行与结果记录

- 结论：`Pass`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 功能面 | 见 4.4 判据 | 符合预期 | `Pass` | Test Suites: 1 passed, 1 tests passed |
| 恢复 / 资源面 | 见 4.4 判据 | 符合预期 | `Pass` | Test Suites: 1 passed, 1 tests passed |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0010` | `Pass` | 配置、观测与清理均符合预期 | Test Suites: 1 passed, 1 tests passed |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
