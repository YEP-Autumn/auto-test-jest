# RFC 6571 Figure 4 Square 原图中 E1 到 MHP 的 ECMP 和单链路故障恢复

## 1. 基本信息

- 用例编号：`0390`
- 用例标题：RFC 6571 Figure 4 Square 原图中 E1 到 MHP 的 ECMP 和单链路故障恢复
- 所属特性 / 分组：`05-IP_ROUTE` / `OSPF配置` / `OSPF LFA`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 按实际执行环境填写；DUT 数量：9 台 |
| 软件版本 | 支持 `fast-reroute per-prefix enable` |
| License | 无 |
| 端口数量 | C2、A1、A2 各 5 个三层接口，其余 2～3 个 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
                                                          +--------+
                       +----------------------------------+  DUTI  |
                       |                                  +---+----+
                     PortA                                    |
                       |                                    PortB
                       |                                      |
                     PortC                                  PortC
                       |                                      |
                +------+-+                                +---+----+
                |  DUTE  +--------PortB <=> PortB---------+  DUTF  +----+
                +---+----+                                +--------+    |
                    |                                                 PortA
                    |                                                   |
                    |                                                   |
                    +-------------PortD <=> PortA-------------+         |
                                                              |       PortE
                +--------+                                +---+----+    |
   +------------+  DUTA  +--------PortA <=> PortA---------+  DUTB  +----+
   |            +----+---+                                +----+---+---------+
 PortB               |                                         |             |
   |                 +--PortC <=> PortA--+ +--PortC <=> PortB--+           PortB
   |                                     | |                                 |
   |   +--------+                    +---+-+--+                   +--------+ |
   |   |  DUTG  +--PortD <=> PortB---+  DUTD  +--PortE <=> PortB--+  DUTH  | |
   |   +----+---+                    +-+------+                   +---+----+ |
   |        |                          |                              |      |
   |        |                        PortC                            |      |
   |        |                          |                              |      |
   |        |                        PortC                            |      |
   |        |                          |                              |      |
 PortA      |                        +-+------+                       |    PortB
   |        +----PortD <=> PortA-----+  DUTC  +----PortE <=> PortA----+      |
   |                                 +--+--+--+                              |
   +------------------------------------+  +---------------------------------+
```

```text
   |        |                        PortC                            |      |
   |        |                        PortC                            |      |
```
| 链路 | 网段 | 端点地址 | 开销 |
| --- | --- | --- | --- |
| C1-C2 | 10.1.2.0/24 | C1=10.1.2.1，C2=10.1.2.2 | 1 |
| C1-A1 | 10.1.3.0/24 | C1=10.1.3.1，A1=10.1.3.2 | 1 |
| C1-A2 | 10.1.4.0/24 | C1=10.1.4.1，A2=10.1.4.2 | 1 |
| C2-A1 | 10.2.3.0/24 | C2=10.2.3.1，A1=10.2.3.2 | 1 |
| C2-A2 | 10.2.4.0/24 | C2=10.2.4.1，A2=10.2.4.2 | 1 |
| C2-A3 | 10.2.5.0/24 | C2=10.2.5.1，A3=10.2.5.2 | 1 |
| C2-A4 | 10.2.6.0/24 | C2=10.2.6.1，A4=10.2.6.2 | 1 |
| A1-A2 | 10.3.4.0/24 | A1=10.3.4.1，A2=10.3.4.2 | 1 |
| A1-E1 | 10.3.7.0/24 | A1=10.3.7.1，E1=10.3.7.2 | 1 |
| A1-E2 | 10.3.8.0/24 | A1=10.3.8.1，E2=10.3.8.2 | 1 |
| A2-E1 | 10.4.7.0/24 | A2=10.4.7.1，E1=10.4.7.2 | 1 |
| A2-E2 | 10.4.8.0/24 | A2=10.4.8.1，E2=10.4.8.2 | 1 |
| A3-A4 | 10.5.6.0/24 | A3=10.5.6.1，A4=10.5.6.2 | 1 |
| A3-E3 | 10.5.9.0/24 | A3=10.5.9.1，E3=10.5.9.2 | 1 |
| A4-E3 | 10.6.9.0/24 | A4=10.6.9.1，E3=10.6.9.2 | 1 |
| Loopback0 | 主机路由 | 10.255.0.1/32 ～ 10.255.0.9/32 | 1 |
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

DUTB～DUTI 按第 2 节地址配置；DUTB（C2）同样配置 `192.0.2.1/32` 的 loopback1。各设备在 `router ospf` 视图使能 `fast-reroute per-prefix enable`；全部邻居 `Full` 后，等待保护表刷新，再执行 4.2 基线检查。

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 检查邻居 | 检查邻居 | `show ip ospf neighbor` | 所有直连邻居均为 `Full` |
| 检查 E1 到 P 的 ECMP | 检查 E1 到 P 的 ECMP | `show ip route 192.0.2.1`（DUTG） | 同时出现 `10.3.7.1, via` 和 `10.4.7.1, via` |
| 检查 LFA 状态 | 检查 LFA 状态 | `show ip ospf fast-reroute per-prefix`（DUTG） | `Fast-reroute per-prefix : enabled`，`Calculation` 的 `runs` 大于 0，`Protected by LFA` 大于 0 |
| 检查基线连通性 | 检查基线连通性 | `ping 192.0.2.1` | `0% packet loss` |
| 恢复 | 链路恢复 | DUTG 的 `PortA` 执行 `no shutdown` | E1-A1 邻居重新为 `Full` |
| 恢复 | ECMP 恢复 | `show ip route 192.0.2.1` | 同时出现 `10.3.7.1, via` 和 `10.4.7.1, via` |
| 恢复 | 恢复动作 | 命令 | 预期 |
| 恢复 | 链路恢复 | DUTA 的 `PortA` 执行 `no shutdown` | C1-C2 邻居重新为 `Full` |
| 恢复 | 保护恢复 | `show ip ospf fast-reroute per-prefix`（DUTA） | `Protected by LFA` 大于 0 |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |
| 观测 | 观测与判定 | 按 4.4 执行 | 见 4.4 判据 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | `show ip ospf neighbor` | 基线时所有直连邻居 `Full`；两个故障周期分别导致 E1-A1、C1-C2 邻居断开并在恢复后重新 `Full` |
| 表项面 | `show ip route 192.0.2.1` | 基线时 E1 形成 `10.3.7.1` 与 `10.4.7.1` 的 ECMP；周期 1 故障后仅保留 `10.4.7.1`；周期 2 故障后 E3 仍有 `10.5.9.1` 或 `10.6.9.1` 下一跳 |
| 保护表面 | `show ip ospf fast-reroute per-prefix`（基线 DUTG，周期 2 恢复 DUTA） | `Calculation` 的 `runs` 大于 0；`Protected by LFA` 基线和周期 2 恢复后均大于 0 |
| 转发面 | `ping 192.0.2.1` | 基线、两个故障周期内均为 `0% packet loss` |
| 恢复 / 资源面 | `show ip route 192.0.2.1`、`show ip ospf fast-reroute per-prefix` | 周期 1 恢复后 ECMP 恢复；周期 2 恢复后保护计数大于 0 |

判定规则：

- 4.2 步骤 1 至 4：所有直连邻居为 `Full`；`192.0.2.1` 在 E1 形成 `10.3.7.1` 与 `10.4.7.1` 的 ECMP；`Fast-reroute per-prefix : enabled`，`Calculation` 的 `runs` 大于 0 且 `Protected by LFA` 大于 0；`ping 192.0.2.1` 为 `0% packet loss`。
- 4.3.1 步骤 1 至 3：E1 到 `192.0.2.1` 的下一跳切换为 `10.4.7.1`；`ping 192.0.2.1` 为 `0% packet loss`。
- 4.4.1 步骤 1 至 2：E1-A1 邻居重新 `Full`；E1 恢复 `10.3.7.1` 与 `10.4.7.1` 的 ECMP。
- 4.3.2 步骤 1 至 3：DUTI 到 `192.0.2.1` 的路由存在且下一跳为 `10.5.9.1` 或 `10.6.9.1`；`ping 192.0.2.1` 为 `0% packet loss`。
- 4.4.2 步骤 1 至 2：C1-C2 邻居重新 `Full`；DUTA 的 `Protected by LFA` 大于 0。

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
interface PortB/PortC/PortD/PortE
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
| `0390` |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
