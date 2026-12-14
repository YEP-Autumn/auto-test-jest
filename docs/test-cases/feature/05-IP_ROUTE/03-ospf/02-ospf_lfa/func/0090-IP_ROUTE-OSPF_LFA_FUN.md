# LFA 保护随绕开主下一跳节点的备份路径出现由 link 升级为 link+node

## 1. 基本信息

- 用例编号：`0090`
- 用例标题：LFA 保护随绕开主下一跳节点的备份路径出现由 link 升级为 link+node
- 所属特性 / 分组：`05-IP_ROUTE` / `OSPF配置` / `OSPF LFA`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 按实际执行环境填写；拓扑后端：能建立 `five_devices_topo_links_type_3` |
| 软件版本 | `show ip route` 输出 `repair path` |
| License | 无 |
| 端口数量 | 5 台 DUT，A~E |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
                             +--------+                   +--------+
    +------------ <=> PortC--|  DUTB  |--PortB <=> PortA--|  DUTC  |
    |                        +---+----+                   +---+----+
    |                            |                            |
    |                          PortA                        PortB
    |                            |                            |
  PortB                        PortA                        PortB
    |                            |                            |
+---+----+                   +---+----+                   +---+----+
|  DUTD  |--PortA <=> PortB--|  DUTA  |--PortC <=> PortA--|  DUTE  |
+--------+                   +---+----+                   +--------+
```

| 链路 | 网段 | 端点地址 | 出方向开销 |
| --- | --- | --- | --- |
| A-B | 10.0.12.0/24 | A=10.0.12.1，B=10.0.12.2 | A 1 |
| B-C | 10.0.23.0/24 | B=10.0.23.1，C=10.0.23.2 | B 1 |
| A-D | 10.0.14.0/24 | A=10.0.14.1，D=10.0.14.2 | A 10，D 10 |
| D-B | 10.0.24.0/24 | D=10.0.24.1，B=10.0.24.2 | D 10，B 10 |
| A-E | 10.0.15.0/24 | A=10.0.15.1，E=10.0.15.2 | A 5，E 5 |
| E-C | 10.0.35.0/24 | E=10.0.35.1，C=10.0.35.2 | E 5，C 5 |
| Loopback0 | 主机路由 | A=1.1.1.1/32，B=2.2.2.2/32，C=3.3.3.3/32，D=4.4.4.4/32，E=5.5.5.5/32 | 1 |

## 3. 预置条件

### 3.1 初始状态

- 初始状态：接口处于默认二层状态；OSPF 进程、Loopback、L3 地址、LFA 配置为空；拓扑后端已建立并启用 `five_devices_topo_links_type_3`；DUTE 的 E-C 接口初始为 `shutdown`

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
interface PortA
no switchport
ip address 10.0.12.1/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface PortB
no switchport
ip address 10.0.14.1/24
ip ospf network point-to-point
ip ospf cost 10
exit
interface PortC
no switchport
ip address 10.0.15.1/24
ip ospf network point-to-point
ip ospf cost 5
exit
interface loopback0
ip address 1.1.1.1/32
exit
router ospf
router-id 1.1.1.1
network 10.0.12.0/24 area 0
network 10.0.14.0/24 area 0
network 10.0.15.0/24 area 0
network 1.1.1.1/32 area 0
fast-reroute per-prefix enable
exit
end
```

DUTB：

```text
configure terminal
interface PortA
no switchport
ip address 10.0.12.2/24
ip ospf network point-to-point
exit
interface PortB
no switchport
ip address 10.0.23.1/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface PortC
no switchport
ip address 10.0.24.2/24
ip ospf network point-to-point
ip ospf cost 10
exit
interface loopback0
ip address 2.2.2.2/32
exit
router ospf
router-id 2.2.2.2
network 10.0.12.0/24 area 0
network 10.0.23.0/24 area 0
network 10.0.24.0/24 area 0
network 2.2.2.2/32 area 0
fast-reroute per-prefix enable
exit
end
```

DUTC：

```text
configure terminal
interface PortA
no switchport
ip address 10.0.23.2/24
ip ospf network point-to-point
exit
interface PortB
no switchport
ip address 10.0.35.2/24
ip ospf network point-to-point
ip ospf cost 5
exit
interface loopback0
ip address 3.3.3.3/32
exit
router ospf
router-id 3.3.3.3
network 10.0.23.0/24 area 0
network 10.0.35.0/24 area 0
network 3.3.3.3/32 area 0
fast-reroute per-prefix enable
exit
end
```

DUTD：

```text
configure terminal
interface PortA
no switchport
ip address 10.0.14.2/24
ip ospf network point-to-point
ip ospf cost 10
exit
interface PortB
no switchport
ip address 10.0.24.1/24
ip ospf network point-to-point
ip ospf cost 10
exit
interface loopback0
ip address 4.4.4.4/32
exit
router ospf
router-id 4.4.4.4
network 10.0.14.0/24 area 0
network 10.0.24.0/24 area 0
network 4.4.4.4/32 area 0
fast-reroute per-prefix enable
exit
end
```

DUTE：

```text
configure terminal
interface PortA
no switchport
ip address 10.0.15.2/24
ip ospf network point-to-point
ip ospf cost 5
exit
interface PortB
no switchport
ip address 10.0.35.1/24
ip ospf network point-to-point
ip ospf cost 5
shutdown
exit
interface loopback0
ip address 5.5.5.5/32
exit
router ospf
router-id 5.5.5.5
network 10.0.15.0/24 area 0
network 10.0.35.0/24 area 0
network 5.5.5.5/32 area 0
fast-reroute per-prefix enable
exit
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 基线检查 | `show ip ospf neighbor`、`show ip ospf route` | 除 C-E 外 A~E 邻居 `Full`（C-E 因 E 侧 `shutdown` 不存在）；DUTA 的 `show ip ospf route` 出现 `3.3.3.3/32` |
| 查询初始 LFA 明细 | 查询初始 LFA 明细 | `show ip ospf fast-reroute per-prefix` | `3.3.3.3/32` 为 `link 2.2.2.2 10.0.14.2` |
| 查询初始 RIB | 查询初始 RIB | `show ip route 3.3.3.3` | 主下一跳 `10.0.12.2`，`repair path: 10.0.14.2` |
| 触发备份路径变化 | 触发备份路径变化 | DUTE 的 E-C 接口执行 `no shutdown` | 见 4.3 |
| 等待 LFA 明细升级 | 等待 LFA 明细升级 | `show ip ospf fast-reroute per-prefix` | `3.3.3.3/32` 变为 `link+node 2.2.2.2 10.0.15.2` |
| 等待 RIB 更新 | 等待 RIB 更新 | `show ip route 3.3.3.3` | 主下一跳仍为 `10.0.12.2`，`repair path` 切换为 `10.0.15.2` |
| 转发检查 | 转发检查 | `ping 3.3.3.3` | `0% packet loss` |
| 恢复初始状态 | 恢复初始状态 | DUTE 的 E-C 接口执行 `shutdown` | 见 4.4 |
| 等待 LFA 明细回退 | 等待 LFA 明细回退 | `show ip ospf fast-reroute per-prefix` | `3.3.3.3/32` 回到 `link 2.2.2.2 10.0.14.2` |
| 恢复后复查 | 恢复后复查 | `show ip route 3.3.3.3` | `repair path` 回到 `10.0.14.2`，主下一跳始终不变 |
| 恢复 | 链路恢复初始态 | 在 DUTE 的 E-C 接口执行 `shutdown` | C-E 邻居断开，LFA 回退 |
| 恢复 | 控制面复查 | `show ip ospf fast-reroute per-prefix` | `3.3.3.3/32` 回到 `link 2.2.2.2 10.0.14.2` |
| 恢复 | RIB 复查 | `show ip route 3.3.3.3` | `repair path` 回到 `10.0.14.2`，主下一跳始终为 `10.0.12.2` |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |
| 观测 | 观测与判定 | 按 4.4 执行 | 见 4.4 判据 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | `show ip ospf neighbor` | A~E 邻居 `Full`；C-E 随 E 侧接口启停出现或消失 |
| 表项面（LFA 明细） | `show ip ospf fast-reroute per-prefix` | `3.3.3.3/32` 的 `Type / Backup nbr` 从 `link / 10.0.14.2` 变为 `link+node / 10.0.15.2` |
| 表项面（OSPF 路由） | `show ip ospf route` | 存在 `3.3.3.3/32`，主路径经 B |
| 表项面（RIB） | `show ip route 3.3.3.3` | 主下一跳保持 `10.0.12.2`，`repair path` 随 LFA 更新 |
| 转发面 | `ping 3.3.3.3` | 丢包率 = 0% |
| 恢复 / 资源面 | 再次 `shutdown` E-C 后复查 LFA 明细与 RIB | `Type / Backup nbr` 与 `repair path` 回到初始值 |

判定规则：

- 步骤 1：A~E 邻居按拓扑为 `Full`，C-E 因 E 侧 `shutdown` 不存在；`show ip ospf route` 中存在 `3.3.3.3/32`。
- 步骤 2：LFA 明细中 `3.3.3.3/32` 为 `link 2.2.2.2 10.0.14.2`。
- 步骤 3：`show ip route 3.3.3.3` 主下一跳 = `10.0.12.2`，`repair path` = `10.0.14.2`。
- 步骤 4 至 6：E-C 接口 `no shutdown` 且 C-E 邻居达到 `Full` 后，LFA 明细为 `link+node 2.2.2.2 10.0.15.2`，RIB 主下一跳仍为 `10.0.12.2`，`repair path` = `10.0.15.2`。
- 步骤 7：`ping 3.3.3.3` 丢包率 = 0%。
- 步骤 8 至 10：E-C 接口再次 `shutdown` 后，LFA 明细回到 `link 2.2.2.2 10.0.14.2`，`repair path` 回到 `10.0.14.2`，主下一跳保持 `10.0.12.2`。

## 5. 清理

以 DUTA 为例，其余设备按各自接口和 Loopback 对称执行。仅对实际配置过 `ip ospf cost` 的接口执行 `no ip ospf cost`；DUTB/DUTC 的 PortA 未配置 cost，不应执行该命令，否则会返回 `% Parameter is not configured`。

```text
configure terminal
no router ospf
interface PortA
no shutdown
no ip ospf cost
no ip ospf network
no ip address
switchport
exit
interface PortB
no shutdown
no ip ospf cost
no ip ospf network
no ip address
switchport
exit
interface PortC
no shutdown
no ip ospf cost
no ip ospf network
no ip address
switchport
exit
no interface loopback0
end
```

DUTE 需确保 E-C 接口先执行 `no shutdown`，再恢复二层状态。清理后检查：

```text
show running-config | include router ospf
show running-config | include fast-reroute
show ip ospf processes-count
show ip ospf neighbor
```

- 现场保留：默认清理。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 协议状态面 | 见 4.4 判据 |  |  |  |
| 表项面（LFA 明细） | 见 4.4 判据 |  |  |  |
| 表项面（OSPF 路由） | 见 4.4 判据 |  |  |  |
| 表项面（RIB） | 见 4.4 判据 |  |  |  |
| 转发面 | 见 4.4 判据 |  |  |  |
| 恢复 / 资源面 | 见 4.4 判据 |  |  |  |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0090` |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
