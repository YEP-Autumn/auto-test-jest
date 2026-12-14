# 多区域 ABR 汇总、外部 Type-1/Type-2 与默认路由正确发布但不受 LFA 保护，单 ABR 故障后撤销

## 1. 基本信息

- 用例编号：`0280`
- 用例标题：多区域 ABR 汇总、外部 Type-1/Type-2 与默认路由正确发布但不受 LFA 保护，单 ABR 故障后撤销
- 所属特性 / 分组：`05-IP_ROUTE` / `OSPF配置` / `OSPF LFA`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 按实际执行环境填写；拓扑后端：能建立对应拓扑 |
| 软件版本 | 接受本用例命令 |
| License | 无 |
| 端口数量 | 按拓扑需要 2~4 个三层接口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
+--------+                   +--------+                   +--------+
|  DUTA  |--PortA <=> PortA--|  DUTB  |--PortB <=> PortB--|  DUTC  |
+--------+                   +--------+                   +--------+
```

| 链路 | 网段 | 端点地址 | 开销 |
| --- | --- | --- | --- |
| A-B | 10.0.12.0/24 | A=10.0.12.1，B=10.0.12.2 | 1 |
| B-C | 10.0.23.0/24 | B=10.0.23.1，C=10.0.23.2 | 1 |
| Loopback0 | 主机路由 | A=1.1.1.1/32，B=2.2.2.2/32，C=3.3.3.3/32 | 1 |

## 3. 预置条件

### 3.1 初始状态

- 初始状态：接口处于默认二层状态；OSPF 进程、Loopback、L3 地址和 LFA 配置为空；拓扑后端已建立并启用对应链路

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
interface PortA
no switchport
ip address 10.0.12.1/24
ip ospf network point-to-point
exit
interface loopback0
ip address 1.1.1.1/32
exit
router ospf
network 10.0.12.0/24 area 0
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
exit
interface loopback0
ip address 2.2.2.2/32
exit
router ospf
network 10.0.12.0/24 area 0
network 10.0.23.0/24 area 1
network 2.2.2.2/32 area 0
area 1 range 3.3.0.0/16
fast-reroute per-prefix enable
exit
end
```

DUTC：

```text
configure terminal
interface PortB
no switchport
ip address 10.0.23.2/24
ip ospf network point-to-point
exit
interface loopback0
ip address 3.3.3.3/32
exit
interface loopback1
ip address 172.16.1.1/32
exit
ip route 172.17.0.0/16 null0
router ospf
network 10.0.23.0/24 area 1
network 3.3.3.3/32 area 1
redistribute connected metric 20 metric-type 2
redistribute static metric 20 metric-type 1
default-information originate always metric-type 2
fast-reroute per-prefix enable
exit
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 邻居 | 邻居 | `show ip ospf neighbor` | A/B、B/C 邻居 `Full` |
| 区域间汇总 | 区域间汇总 | `show ip ospf route` | 存在 `IA 3.3.0.0/16` |
| Type-1 外部路由 | Type-1 外部路由 | `show ip ospf route` | 存在 `E1 172.17.0.0/16` |
| Type-2 外部路由 | Type-2 外部路由 | `show ip ospf route` | 存在 `E2 172.16.1.1/32` |
| 默认路由 | 默认路由 | `show ip ospf route` | 存在 `E2 0.0.0.0/0` |
| LFA 汇总 | LFA 汇总 | `show ip ospf fast-reroute per-prefix` | `Area 0.0.0.0`；`Fast-reroute per-prefix : enabled`；`LFA prefixes` 大于 0 |
| 无虚假保护 | 无虚假保护 | `show ip ospf fast-reroute per-prefix` | `Protected by LFA : 0`（单 ABR/ASBR 路径没有备份） |
| 连通性 | 连通性 | `ping 3.3.3.3` | `0% packet loss` |
| 恢复 | 链路恢复 | DUTA `PortA` 执行 `no shutdown` | 区域间、外部和默认路由重新出现 |
| 恢复 | 区域间路由 | `show ip route 3.3.0.0/16` | 下一跳为 `10.0.12.2, via` |
| 恢复 | 默认路由 | `show ip route 0.0.0.0/0` | 存在 `0.0.0.0/0` |
| 恢复 | 连通性 | `ping 3.3.3.3` | `0% packet loss` |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |
| 观测 | 观测与判定 | 按 4.4 执行 | 见 4.4 判据 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | `show ip ospf neighbor` | A/B、B/C 邻居 `Full` |
| 表项面 | `show ip route`、`show ip ospf route` | 区域间、外部和默认路由存在，故障后撤销，恢复后重新出现 |
| 计数 / 告警面 | `show ip ospf fast-reroute per-prefix` | `Protected by LFA : 0`，且 `LFA prefixes` 大于 0 |
| 转发面 | `ping 3.3.3.3` | 丢包率 = 0% |
| 恢复 / 资源面 | 恢复后的路由回显 | 区域间、外部和默认路由恢复 |

判定规则：

- 步骤 1：`show ip ospf neighbor` 中 A/B、B/C 邻居均为 `Full`。
- 步骤 2：`show ip ospf route` 同时存在 `IA 3.3.0.0/16`、`E1 172.17.0.0/16`、`E2 172.16.1.1/32` 和 `E2 0.0.0.0/0`。
- 步骤 3：`show ip ospf fast-reroute per-prefix` 显示 `Area 0.0.0.0`、`Fast-reroute per-prefix : enabled`、`LFA prefixes` 大于 0，且 `Protected by LFA : 0`。
- 步骤 4：`ping 3.3.3.3` 丢包率 = 0%。
- 步骤 5：关闭 `PortA` 后，`show ip route 3.3.0.0/16`、`show ip route 172.17.0.0/16`、`show ip route 0.0.0.0/0` 均返回 `% Network not in table`。
- 步骤 6：恢复 `PortA` 后，`show ip route 3.3.0.0/16` 的下一跳为 `10.0.12.2, via`；`show ip route 0.0.0.0/0` 中存在 `0.0.0.0/0`；区域间、外部和默认路由重新出现；`ping 3.3.3.3` 丢包率 = 0%。

## 5. 清理

DUTA/DUTB/DUTC 按各自接口、Loopback 和静态路由对称执行，以 DUTA 为例：

```text
configure terminal
no router ospf
interface PortA
no shutdown
no ip ospf network
no ip address
switchport
exit
no interface loopback0
end
```

DUTC 额外执行：

```text
configure terminal
no ip route 172.17.0.0/16 null0
no interface loopback1
end
```

清理后检查：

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
| `0280` |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
