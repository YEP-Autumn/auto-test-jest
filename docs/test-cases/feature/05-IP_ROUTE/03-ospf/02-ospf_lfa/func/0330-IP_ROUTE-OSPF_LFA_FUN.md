# RFC 5286 Figure 7 等价拓扑中 LFA 候选 N 的路径经区域穿越回到 S

## 1. 基本信息

- 用例编号：`0330`
- 用例标题：RFC 5286 Figure 7 等价拓扑中 LFA 候选 N 的路径经区域穿越回到 S
- 所属特性 / 分组：`05-IP_ROUTE` / `OSPF配置` / `OSPF LFA`
- 级别：P2
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 按实际执行环境填写；DUT 数量：8 台（DUTA~DUTH）；多区域：支持 `area 0/1/2` 与 ABR/ASBR |
| 软件版本 | 支持 `fast-reroute per-prefix enable` |
| License | 无 |
| 端口数量 | 每台设备 2～4 个三层接口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
       +--------+                              +--------+                              +--------+
       |  DUTB  +-------PortA <=> PortA--------+  DUTA  +-------PortB <=> PortA--------+  DUTF  |
       +---+----+                              +-+------+                              +---+----+
           |                                     |                                         |
         PortB                                 PortC                                     PortB
           |                                     |                                         |
         PortA                                   |                                       PortA
           |                                     |                                         |
       +---+----+                                |                                     +---+----+
 +-----+  DUTC  +-----+                          |                                     |  DUTG  |
 |     +-----+--+     |                        PortA                                   +------+-+
 |           |        |                          |                                            |
 |           |        |                        +-+------+                                   PortB
 |           |        +----PortD <=> PortD-----+  DUTE  +-----+                               |
 |           |                                 +---+----+     |                             PortB
 |           |                                     |          |                               |
 |           |                                   PortB        |                        +------+-+
 |           |                                     |          +----PortC <=> PortC-----+  DUTH  |
 |           |                                   PortB                                 +--+-----+
 |           |                                     |                                      |
 |           |                                 +---+----+                                 |
 |           +---------PortC <=> PortA---------+  DUTD  |                                 |
 |                                             +--------+                                 |
 |                                                                                        |
 |                                                                                        |
 |                                                                                        |
 +--------------------------------------PortB <=> PortA-----------------------------------+
```

| DUT | 角色 | 区域 |
| --- | --- | --- |
| A | S | area 1 |
| B | N | area 1 |
| C | A（ABR） | area 1 + area 2 + backbone |
| D | F（area 2 转接） | area 2 |
| E | B（ABR） | area 1 + area 2 + backbone |
| F | E | area 1 |
| G | X | area 1 |
| H | ASBR | area 1 + area 2 |

| 链路 | 区域 | 网段 | 端点地址 | 开销 |
| --- | --- | --- | --- | --- |
| S-N | area 1 | 10.1.2.0/24 | S=10.1.2.1，N=10.1.2.2 | 40 |
| N-A | area 1 | 10.2.3.0/24 | N=10.2.3.1，A=10.2.3.2 | 5 |
| A-ASBR | area 1 | 10.3.6.0/24 | A=10.3.6.1，ASBR=10.3.6.2 | 35 |
| S-E | area 1 | 10.1.7.0/24 | S=10.1.7.1，E=10.1.7.2 | 5 |
| E-X | area 1 | 10.7.8.0/24 | E=10.7.8.1，X=10.7.8.2 | 5 |
| X-ASBR | area 1 | 10.8.6.0/24 | X=10.8.6.1，ASBR=10.8.6.2 | 5 |
| B-S | area 1 | 10.1.5.0/24 | B=10.1.5.1，S=10.1.5.2 | 5 |
| A-F | area 2 | 10.3.4.0/24 | A=10.3.4.1，F=10.3.4.2 | 5 |
| F-B | area 2 | 10.4.5.0/24 | F=10.4.5.1，B=10.4.5.2 | 5 |
| B-ASBR | area 2 | 10.5.6.0/24 | B=10.5.6.1，ASBR=10.5.6.2 | 22 |
| A-B | backbone | 10.3.5.0/24 | A=10.3.5.1，B=10.3.5.2 | 100 |
| Loopback0 | 各区域 | 主机路由 | 10.255.0.1/32 ～ 10.255.0.8/32 | 1 |
| 外部前缀 | Type-2 | 主机路由 | 198.51.100.1/32，ASBR 发布 | metric 20 |

| 节点 | 到 ASBR 的区域和开销 | 下一跳 |
| --- | --- | --- |
| S | area 1，15 | E |
| N | area 1，40 | A |
| A（ABR） | area 2，32（< area 1 的 35） | F |
| B（ABR） | area 1，20（< area 2 的 22） | S |
| F（area 2） | area 2，27 | B |

## 3. 预置条件

### 3.1 初始状态

- 初始状态：接口处于默认二层状态；OSPF 进程、Loopback、L3 地址和 LFA 配置为空；拓扑后端已建立并启用对应链路

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA（S）示例：

```text
configure terminal
interface PortA
no switchport
ip address 10.1.2.1/24
ip ospf network point-to-point
ip ospf cost 40
exit
interface PortB
no switchport
ip address 10.1.7.1/24
ip ospf network point-to-point
ip ospf cost 5
exit
interface PortC
no switchport
ip address 10.1.5.2/24
ip ospf network point-to-point
ip ospf cost 5
exit
interface loopback0
ip address 10.255.0.1/32
exit
router ospf
router-id 10.255.0.1
network 10.1.2.0/24 area 1
network 10.1.7.0/24 area 1
network 10.1.5.0/24 area 1
network 10.255.0.1/32 area 1
exit
end
```

DUTB～DUTG 按第 2 节地址、区域和开销配置。DUTH（ASBR）额外配置：

```text
interface loopback1
ip address 198.51.100.1/32
exit
router ospf
redistribute connected metric 20 metric-type 2
exit
```

全部邻居 `Full` 后，在各设备 OSPF 进程视图执行 `fast-reroute per-prefix enable`。

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 配置 | 配置生效 | `show running-config \ | include router ospf`、`show running-config \ |
| 邻居基线 | 邻居基线 | `show ip ospf neighbor` | 各区域直连邻居均为 `Full` |
| 外部路由存在 | 外部路由存在 | `show ip ospf route`（DUTA） | 存在 `E2 198.51.100.1/32` |
| S 的路径 | S 的路径 | `show ip route 198.51.100.1` | 下一跳 `10.1.7.2`（经 E） |
| N 的路径 | N 的路径 | `show ip route 198.51.100.1`（DUTB） | 下一跳 `10.2.3.2`（经 A） |
| A 的路径 | A 的路径 | `show ip route 198.51.100.1`（DUTC） | 下一跳 `10.3.4.2`（经 area 2 的 F） |
| B 的路径 | B 的路径 | `show ip route 198.51.100.1`（DUTE） | 下一跳 `10.1.5.2`（经 area 1 的 S） |
| F 的路径 | F 的路径 | `show ip route 198.51.100.1`（DUTD） | 下一跳 `10.4.5.2`（经 B） |
| LFA 计算 | LFA 计算 | `show ip ospf fast-reroute per-prefix` | `Calculation` 的 `runs` 大于 0 |
| 受保护前缀 | 受保护前缀 | `show ip ospf fast-reroute per-prefix` | `Protected by LFA` 大于 0 |
| 连通性基线 | 连通性基线 | `ping 198.51.100.1` | `0% packet loss` |
| 触发故障 | 触发故障 | 关闭 DUTA 的 `PortB` | 见 4.3 |
| 恢复链路 | 恢复链路 | 恢复 DUTA 的 `PortB` | 见 4.4 |
| 恢复 | 链路恢复 | 在 DUTA 的 `PortB` 执行 `no shutdown` | `10.1.7.2` 邻居恢复 `Full` |
| 恢复 | 主路径回切 | `show ip route 198.51.100.1` | 主路径回到 `10.1.7.2` |
| 恢复 | 保护计数恢复 | `show ip ospf fast-reroute per-prefix` | `Protected by LFA` 大于 0 |
| 恢复 | 转发恢复 | `ping 198.51.100.1` | `0% packet loss` |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |
| 观测 | 观测与判定 | 按 4.4 执行 | 见 4.4 判据 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | `show ip ospf neighbor` | 各区域直连邻居 `Full`；故障期间 `10.1.7.2` 邻居断开 |
| 表项面（区域选择） | `show ip route 198.51.100.1`（各节点） | A 经 area 2 的 F（`10.3.4.2`），B 经 area 1 的 S（`10.1.5.2`），F 经 B（`10.4.5.2`） |
| 表项面（OSPF 路由） | `show ip ospf route` | 存在 `E2 198.51.100.1/32` |
| 计数 / 告警面 | `show ip ospf fast-reroute per-prefix` | `runs` 大于 0，`Protected by LFA` 大于 0 |
| 转发面 | `ping 198.51.100.1` | 基线、故障后、恢复后丢包率均为 0% |
| 过程观测 | 抓包或日志 | 记录故障瞬间的短暂环路或丢包，作为观测项 |
| 恢复 / 资源面 | 恢复 `PortB` 后复查邻居、路由与保护计数 | 主路径回到 `10.1.7.2`，保护计数恢复 |

判定规则：

- 步骤 1 至 11：配置项存在；各区域邻居状态为 `Full`；`show ip ospf route` 存在 `E2 198.51.100.1/32`；S、N、A、B、F 的下一跳依次为 `10.1.7.2`、`10.2.3.2`、`10.3.4.2`、`10.1.5.2`、`10.4.5.2`；`runs` 大于 0；`Protected by LFA` 大于 0；丢包率 = 0%。
- 步骤 12：关闭 `PortB` 后，S 的下一跳收敛为 `10.1.5.2` 或 `10.1.2.2`，丢包率 = 0%。
- 步骤 13：恢复 `PortB` 后，S 的下一跳回到 `10.1.7.2`，`Protected by LFA` 大于 0，丢包率 = 0%。
- 区域穿越：A 经 area 2 到达 ASBR、B 经 area 1 回到 S 的区域选择关系应保持不变。

## 5. 清理

各设备执行：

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
interface PortB/PortC/PortD
no shutdown
no ip ospf cost
no ip ospf network
no ip address
switchport
exit
no interface loopback0
no interface loopback1
end
```

清理后检查：

```text
show running-config | include router ospf
show running-config | include redistribute
show running-config | include fast-reroute
show ip ospf processes-count
```

- 现场保留：默认清理。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 协议状态面 | 见 4.4 判据 |  |  |  |
| 表项面（区域选择） | 见 4.4 判据 |  |  |  |
| 表项面（OSPF 路由） | 见 4.4 判据 |  |  |  |
| 计数 / 告警面 | 见 4.4 判据 |  |  |  |
| 转发面 | 见 4.4 判据 |  |  |  |
| 过程观测 | 见 4.4 判据 |  |  |  |
| 恢复 / 资源面 | 见 4.4 判据 |  |  |  |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0330` |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
