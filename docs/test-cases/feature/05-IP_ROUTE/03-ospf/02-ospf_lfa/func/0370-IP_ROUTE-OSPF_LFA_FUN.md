# RFC 6571 Triangle 原图中 MHP 在单链路故障后保持可达

## 1. 基本信息

- 用例编号：`0370`
- 用例标题：RFC 6571 Triangle 原图中 MHP 在单链路故障后保持可达
- 所属特性 / 分组：`05-IP_ROUTE` / `OSPF配置` / `OSPF LFA`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 按实际执行环境填写；拓扑后端：四设备 Triangle 拓扑可建立 |
| 软件版本 | 支持 `fast-reroute per-prefix enable` |
| License | 无 |
| 端口数量 | 每台设备 2～3 个三层接口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
                             +--------+
 +-------------------PortA---|  DUTA  |--PortB-------------------+
 |                           +---+----+                          |
 |                               |                               |
 |                             PortC                             |
 |                               |                               |
 |                             PortA                             |
 |                               |                               |
 |                           +---+----+                          |
 |     +--------------PortB--|  DUTD  |                          |
 |     |                     +--------+                          |
 |     |                                                         |
PortA PortC                                                     PortA
 |     |                                                         |
+-+-----+-+                                                 +-----+---+
|  DUTB   |-----------------PortB <=> PortB-----------------|  DUTC   |
+---------+                                                 +---------+
```

```text
 |                             PortC                             |
 |                             PortA                             |
```
| 链路 | 网段 | 端点地址 | 开销 |
| --- | --- | --- | --- |
| C1-C2 | 10.1.2.0/24 | C1=10.1.2.1，C2=10.1.2.2 | 1 |
| C1-E1 | 10.1.3.0/24 | C1=10.1.3.1，E1=10.1.3.2 | 1 |
| C2-E1 | 10.2.3.0/24 | C2=10.2.3.1，E1=10.2.3.2 | 1 |
| C1-E2 | 10.1.4.0/24 | C1=10.1.4.1，E2=10.1.4.2 | 1 |
| C2-E2 | 10.2.4.0/24 | C2=10.2.4.1，E2=10.2.4.2 | 1 |
| Loopback0 | 主机路由 | C1=10.255.0.1/32，C2=10.255.0.2/32，E1=10.255.0.3/32，E2=10.255.0.4/32 | 1 |
| MHP P | 主机路由 | 192.0.2.1/32，C1/C2 双端发布 | 1 |

## 3. 预置条件

### 3.1 初始状态

- 初始状态：接口处于默认二层状态；OSPF 进程、Loopback、L3 地址和 LFA 配置为空；拓扑后端已建立并启用对应链路

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA（C1）：

```text
configure terminal
interface PortA
no switchport
ip address 10.1.2.1/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface PortB
no switchport
ip address 10.1.3.1/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface PortC
no switchport
ip address 10.1.4.1/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface loopback0
ip address 10.255.0.1/32
exit
interface loopback1
ip address 192.0.2.1/32
exit
router ospf
router-id 10.255.0.1
network 10.1.2.0/24 area 0
network 10.1.3.0/24 area 0
network 10.1.4.0/24 area 0
network 10.255.0.1/32 area 0
network 192.0.2.1/32 area 0
exit
end
```

DUTB（C2）按第 2 节地址与开销对称配置，并配置相同的 `192.0.2.1/32` loopback1；DUTC（E1）、DUTD（E2）按第 2 节地址配置两条上游链路。各设备在 `router ospf` 视图使能 `fast-reroute per-prefix enable`；全部邻居 `Full` 后，等待保护表刷新，再执行 4.2 基线检查。

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 检查邻居 | 检查邻居 | `show ip ospf neighbor` | 所有直连邻居均为 `Full`；E1 的上游邻居 `10.255.0.1`、`10.255.0.2` 均为 `Full` |
| 检查 LFA 状态 | 检查 LFA 状态 | `show ip ospf fast-reroute per-prefix`（DUTC） | `Fast-reroute per-prefix : enabled`，`Calculation` 的 `runs` 大于 0，`Protected by LFA` 大于 0 |
| 检查 MHP ECMP | 检查 MHP ECMP | `show ip ospf route` | `192.0.2.1/32` 同时经 `via 10.1.3.1` 和 `via 10.2.3.1` |
| 检查 E1 到 E2 的 ECMP | 检查 E1 到 E2 的 ECMP | `show ip ospf route` | `10.255.0.4/32` 同时经 `via 10.1.3.1` 和 `via 10.2.3.1` |
| 检查基线连通性 | 检查基线连通性 | `ping 192.0.2.1`、`ping 10.255.0.4` | 均为 `0% packet loss` |
| 恢复 | 链路恢复 | DUTC 的 `PortA` 执行 `no shutdown` | E1-C1 邻居重新为 `Full` |
| 恢复 | MHP ECMP 恢复 | `show ip ospf route` | `192.0.2.1/32` 重新同时经 `via 10.1.3.1` 和 `via 10.2.3.1` |
| 恢复 | 保护恢复 | `show ip ospf fast-reroute per-prefix` | `Protected by LFA` 大于 0 |
| 恢复 | 恢复后连通性 | `ping 192.0.2.1` | `0% packet loss` |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |
| 观测 | 观测与判定 | 按 4.4 执行 | 见 4.4 判据 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | `show ip ospf neighbor` | 故障前所有直连邻居 `Full`；恢复后 E1-C1 邻居重新 `Full` |
| 表项面 | `show ip ospf route` | 基线与恢复后 `192.0.2.1/32` 和 `10.255.0.4/32` 均为 `10.1.3.1` 与 `10.2.3.1` 的双下一跳；故障后 `192.0.2.1/32` 仅保留 `10.2.3.1` |
| 保护表面 | `show ip ospf fast-reroute per-prefix`（DUTC） | `Calculation` 的 `runs` 大于 0；`Protected by LFA` 故障前和恢复后均大于 0 |
| 转发面 | `ping 192.0.2.1`、`ping 10.255.0.4` | 故障前、故障期间和恢复后均为 `0% packet loss` |
| 恢复 / 资源面 | `show ip ospf neighbor`、`show ip ospf route` | 恢复后邻居和 MHP ECMP 回到基线 |

判定规则：

- 4.2 步骤 1 至 5：所有直连邻居为 `Full`；`Fast-reroute per-prefix : enabled`，`Calculation` 的 `runs` 大于 0 且 `Protected by LFA` 大于 0；`192.0.2.1/32` 和 `10.255.0.4/32` 均形成 `10.1.3.1` 与 `10.2.3.1` 的双下一跳；2 个 ping 均为 `0% packet loss`。
- 4.3 步骤 1 至 3：`192.0.2.1/32` 仅保留 `10.2.3.1` 下一跳；`ping 192.0.2.1`、`ping 10.255.0.4` 均为 `0% packet loss`。
- 4.4 步骤 1 至 4：`192.0.2.1/32` 重新形成 `10.1.3.1` 与 `10.2.3.1` 的 ECMP；`Protected by LFA` 大于 0；`ping 192.0.2.1` 为 `0% packet loss`。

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
| 保护表面 | 见 4.4 判据 |  |  |  |
| 转发面 | 见 4.4 判据 |  |  |  |
| 恢复 / 资源面 | 见 4.4 判据 |  |  |  |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0370` |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
