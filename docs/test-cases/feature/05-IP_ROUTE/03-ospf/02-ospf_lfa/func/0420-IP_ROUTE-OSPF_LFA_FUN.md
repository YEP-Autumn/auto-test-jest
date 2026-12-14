# RFC 8518 Figure 2 原图中 MHP 的两个 ECMP 主下一跳在单路径故障后保持可达

## 1. 基本信息

- 用例编号：`0420`
- 用例标题：RFC 8518 Figure 2 原图中 MHP 的两个 ECMP 主下一跳在单路径故障后保持可达
- 所属特性 / 分组：`05-IP_ROUTE` / `OSPF配置` / `OSPF LFA`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 按实际执行环境填写；拓扑后端：六设备拓扑可建立 |
| 软件版本 | 支持 `fast-reroute per-prefix enable` |
| License | 无 |
| 端口数量 | 每台设备 2～3 个三层接口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
+--------+                   +--------+                   +--------+
|  DUTB  |--PortC <=> PortA--|  DUTA  |--PortA <=> PortA--|  DUTC  |
+---+----+                   +---+----+                   +------+-+
    |                            |                               |
  PortB                        PortB                           PortB
    |                            |                               |
    |                            +----------------PortA-----+    |
    |                                                       |    |
  PortA                                                     |  PortB
    |                                                       |    |
+---+----+                                                +-+----+-+
|  DUTE  |                                                |  DUTD  |
+---+----+                                                +---+----+
    |                                                         |
  PortB                                                     PortC
    |                                                         |
    |                        +--------+                       |
    +----------PortB---------|  DUTF  |--PortA----------------+
                             +--------+
```

```text
|  DUTE  |                                                |  DUTD  |
```
| 链路 | 网段 | 端点地址 | 开销 |
| --- | --- | --- | --- |
| S-N2 | 10.1.3.0/24 | S=10.1.3.1，N2=10.1.3.2 | 4 |
| S-B | 10.1.4.0/24 | S=10.1.4.1，B=10.1.4.2 | 3 |
| S-N1 | 10.1.2.0/24 | S=10.1.2.1，N1=10.1.2.2 | 10 |
| N1-E | 10.2.5.0/24 | N1=10.2.5.1，E=10.2.5.2 | 5 |
| N2-B | 10.3.4.0/24 | N2=10.3.4.1，B=10.3.4.2 | 4 |
| B-F | 10.4.6.0/24 | B=10.4.6.1，F=10.4.6.2 | 1 |
| E-F | 10.5.6.0/24 | E=10.5.6.1，F=10.5.6.2 | 16 |
| Loopback0 | 主机路由 | S=10.255.0.1，N1=10.255.0.2，N2=10.255.0.3，B=10.255.0.4，E=10.255.0.5，F=10.255.0.6 | 1 |
| MHP P | 主机路由 | 192.0.2.1/32，E/F 双端发布，E 侧 cost 5，F 侧 cost 16 | — |

## 3. 预置条件

### 3.1 初始状态

- 初始状态：接口处于默认二层状态；OSPF 进程、Loopback、L3 地址和 LFA 配置为空；拓扑后端已建立并启用对应链路

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA（S）：

```text
configure terminal
interface PortA
no switchport
ip address 10.1.3.1/24
ip ospf network point-to-point
ip ospf cost 4
exit
interface PortB
no switchport
ip address 10.1.4.1/24
ip ospf network point-to-point
ip ospf cost 3
exit
interface PortC
no switchport
ip address 10.1.2.1/24
ip ospf network point-to-point
ip ospf cost 10
exit
interface loopback0
ip address 10.255.0.1/32
exit
router ospf
router-id 10.255.0.1
network 10.1.3.0/24 area 0
network 10.1.4.0/24 area 0
network 10.1.2.0/24 area 0
network 10.255.0.1/32 area 0
exit
end
```

DUTB～DUTF 按第 2 节地址和开销配置。E、F 额外配置：

```text
interface loopback1
ip address 192.0.2.1/32
ip ospf cost 5        # E 侧
exit
```

F 侧 `loopback1` 的 `ip ospf cost` 为 16。全部邻居 `Full` 后，在各设备 OSPF 进程视图执行：

```text
fast-reroute per-prefix enable
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 配置 | 配置生效 | `show running-config \ | include router ospf`、`show running-config \ |
| 邻居基线 | 邻居基线 | `show ip ospf neighbor` | 所有直连邻居为 `Full` |
| LFA 使能 | LFA 使能 | `show ip ospf fast-reroute per-prefix` | `Fast-reroute per-prefix : enabled` |
| LFA 计算 | LFA 计算 | `show ip ospf fast-reroute per-prefix` | `Calculation` 的 `runs` 大于 0 |
| 受保护前缀 | 受保护前缀 | `show ip ospf fast-reroute per-prefix` | `Protected by LFA` 大于 0 |
| MHP ECMP 基线 | MHP ECMP 基线 | `show ip ospf route` | `192.0.2.1/32` 同时经 `via 10.1.2.2` 和 `via 10.1.4.2` |
| 连通性基线 | 连通性基线 | `ping 192.0.2.1` | `0% packet loss` |
| 触发故障 | 触发故障 | 关闭 DUTA 的 `PortB` | 见 4.3 |
| 恢复链路 | 恢复链路 | 恢复 DUTA 的 `PortB` | 见 4.4 |
| 恢复 | 链路恢复 | 在 DUTA 的 `PortB` 执行 `no shutdown` | `10.1.4.2` 邻居恢复 `Full` |
| 恢复 | MHP 回切 | `show ip ospf route`、`show ip route 192.0.2.1` | `192.0.2.1/32` 重新形成经 `10.1.2.2` 与 `10.1.4.2` 的 ECMP |
| 恢复 | 保护计数恢复 | `show ip ospf fast-reroute per-prefix` | `Protected by LFA` 大于 0 |
| 恢复 | 转发恢复 | `ping 192.0.2.1` | `0% packet loss` |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |
| 观测 | 观测与判定 | 按 4.4 执行 | 见 4.4 判据 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | `show ip ospf neighbor` | 所有直连邻居 `Full`；故障期间 `10.1.4.2` 邻居断开 |
| 表项面 | `show ip ospf route`、`show ip route 192.0.2.1` | 基线为 ECMP；故障后仅保留 `via 10.1.2.2` 与 `10.1.2.2, via <接口>` |
| 计数 / 告警面 | `show ip ospf fast-reroute per-prefix` | `runs` 大于 0，`Protected by LFA` 大于 0 |
| 转发面 | `ping 192.0.2.1` | 基线、故障后、恢复后丢包率均为 0% |
| 恢复 / 资源面 | 恢复 `PortB` 后复查邻居、路由与保护计数 | ECMP 与 LFA 保护计数恢复 |

判定规则：

- 步骤 1 至 7：配置项存在；邻居状态为 `Full`；LFA 已使能且 `runs` 大于 0；`Protected by LFA` 大于 0；`192.0.2.1/32` 的 ECMP 下一跳同时包含 `10.1.2.2` 与 `10.1.4.2`；`ping 192.0.2.1` 丢包率 = 0%。
- 步骤 8：关闭 `PortB` 后，`show ip route 192.0.2.1` 的下一跳为 `10.1.2.2`，`show ip ospf route` 中 `192.0.2.1/32` 仅保留 `via 10.1.2.2`，丢包率 = 0%。
- 步骤 9：恢复 `PortB` 后，ECMP 重新形成，`Protected by LFA` 大于 0，丢包率 = 0%。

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
interface PortB/PortC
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

无 loopback1 的设备跳过最后一条。清理后检查：

```text
show running-config | include router ospf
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
| 表项面 | 见 4.4 判据 |  |  |  |
| 计数 / 告警面 | 见 4.4 判据 |  |  |  |
| 转发面 | 见 4.4 判据 |  |  |  |
| 恢复 / 资源面 | 见 4.4 判据 |  |  |  |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0420` |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
