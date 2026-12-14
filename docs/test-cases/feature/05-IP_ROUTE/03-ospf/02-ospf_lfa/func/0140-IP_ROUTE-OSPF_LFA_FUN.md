# Broadcast 共享网段下 node-only LFA 的 Type 验证与节点故障快速倒换

## 1. 基本信息

- 用例编号：`0140`
- 用例标题：Broadcast 共享网段下 node-only LFA 的 Type 验证与节点故障快速倒换
- 所属特性 / 分组：`05-IP_ROUTE` / `OSPF配置` / `OSPF LFA`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 按实际执行环境填写；拓扑后端：能建立 `five_devices_topo_links_type_5`；二层能力：DUTE 支持 `vlan database`、`switchport access vlan`；BFD：支持 `ip ospf bfd` 和 `bfd interval`；测试仪：支持 burst 发送与抓包计数 |
| 软件版本 | `show ip route` 输出 `repair path` |
| License | 无 |
| 端口数量 | 5 台 DUT，A~E |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
        +---------------------------------------------------+
        |                       DUTE                        |
        |                    L2 switch                      |
        +-----+-------------------+-------------------+-----+
              |                   |                   |
            PortA               PortB               PortC
              |                   |                   |
            PortA               PortA               PortA
              |                   |                   |
          +---+----+          +---+----+          +---+----+
          |  DUTA  |          |  DUTB  |          |  DUTC  |
          +---+----+          +---+----+          +---+----+
              |                   |                   |
            PortB               PortB               PortB
              |                   |                   |
        StreamPort.A    +---------+-------------------+---------+
                        |                 DUTD                  |
                        +-------------------+-------------------+
                                            |
                                          PortC
                                            |
                                      StreamPort.B
```

```text
        |                    L2 switch                      |
          |  DUTA  |          |  DUTB  |          |  DUTC  |
                        |                 DUTD                  |
```
| 链路 | 网段 | 端点地址 | 网络类型 / 开销 |
| --- | --- | --- | --- |
| 共享广播域（A/B/C 经 DUTE） | 10.0.1.0/24 | A=10.0.1.1，B=10.0.1.2，C=10.0.1.3 | broadcast；A/B 开销 1，C 开销 3（非对称） |
| B-D | 10.0.2.0/24 | B=10.0.2.1，D=10.0.2.2 | point-to-point / 1 |
| C-D | 10.0.3.0/24 | C=10.0.3.1，D=10.0.3.2 | point-to-point / 2 |
| 逻辑端口 A ↔ DUTA PortB | 198.51.100.0/24 | A 侧 198.51.100.1，测试仪 198.51.100.2 | — |
| DUTD PortC ↔ 逻辑端口 B | 203.0.113.0/24 | D 侧 203.0.113.1，测试仪 203.0.113.2 | — |
| Loopback0 | 主机路由 | A=1.1.1.1/32，B=2.2.2.2/32，C=3.3.3.3/32，D=4.4.4.4/32 | 1 |

## 3. 预置条件

### 3.1 初始状态

- 初始状态：接口处于默认二层状态；OSPF 进程、Loopback、L3 地址、接口开销、静态 ARP、VLAN、BFD 和 LFA 配置为空；拓扑后端已建立 `five_devices_topo_links_type_5`，DUTE 已按第 2 章作为二层交换机接入；DUTD 配置静态 ARP `203.0.113.2 -> 0002.0002.0002`，用于把流量送到测试仪

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA（S）：

```text
configure terminal
interface PortA
no switchport
no shutdown
ip address 10.0.1.1/24
ip ospf network broadcast
ip ospf cost 1
ip ospf priority 1
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface PortB
no switchport
no shutdown
ip address 198.51.100.1/24
exit
interface loopback0
ip address 1.1.1.1/32
no shutdown
exit
router ospf
router-id 1.1.1.1
network 10.0.1.0/24 area 0
network 1.1.1.1/32 area 0
fast-reroute per-prefix enable
exit
end
```

DUTB（E）：

```text
configure terminal
interface PortA
no switchport
no shutdown
ip address 10.0.1.2/24
ip ospf network broadcast
ip ospf cost 1
ip ospf priority 100
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface PortB
no switchport
no shutdown
ip address 10.0.2.1/24
ip ospf network point-to-point
ip ospf cost 1
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface loopback0
ip address 2.2.2.2/32
no shutdown
exit
router ospf
router-id 2.2.2.2
network 10.0.1.0/24 area 0
network 10.0.2.0/24 area 0
network 2.2.2.2/32 area 0
fast-reroute per-prefix enable
exit
end
```

DUTC（N）：

```text
configure terminal
interface PortA
no switchport
no shutdown
ip address 10.0.1.3/24
ip ospf network broadcast
ip ospf cost 3
ip ospf priority 50
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface PortB
no switchport
no shutdown
ip address 10.0.3.1/24
ip ospf network point-to-point
ip ospf cost 2
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface loopback0
ip address 3.3.3.3/32
no shutdown
exit
router ospf
router-id 3.3.3.3
network 10.0.1.0/24 area 0
network 10.0.3.0/24 area 0
network 3.3.3.3/32 area 0
fast-reroute per-prefix enable
exit
end
```

DUTD（Destination）：

```text
configure terminal
interface PortA
no switchport
no shutdown
ip address 10.0.2.2/24
ip ospf network point-to-point
ip ospf cost 1
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface PortB
no switchport
no shutdown
ip address 10.0.3.2/24
ip ospf network point-to-point
ip ospf cost 2
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface PortC
no switchport
no shutdown
ip address 203.0.113.1/24
exit
interface loopback0
ip address 4.4.4.4/32
no shutdown
exit
arp 203.0.113.2 0002.0002.0002
router ospf
router-id 4.4.4.4
network 10.0.2.0/24 area 0
network 10.0.3.0/24 area 0
network 4.4.4.4/32 area 0
network 203.0.113.0/24 area 0
fast-reroute per-prefix enable
exit
end
```

DUTE（中心二层交换机）：

```text
configure terminal
vlan database
vlan 2
exit
interface PortA
switchport mode access
switchport access vlan 2
no shutdown
exit
interface PortB
switchport mode access
switchport access vlan 2
no shutdown
exit
interface PortC
switchport mode access
switchport access vlan 2
no shutdown
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 邻居检查 | 邻居检查 | `show ip ospf neighbor` | A/B/C/D 的直连邻居 `Full`；A 与 B、C 均 Full；B 为 DR、C 为 BDR |
| BFD 基线 | BFD 基线 | `show bfd session detail` | A/D 各 2 条、B/C 各 3 条 `Session State : Up` |
| 主路径检查 | 主路径检查 | `show ip ospf route`、`show ip route 4.4.4.4` | 存在 `4.4.4.4/32`，主下一跳 `10.0.1.2` |
| LFA 汇总 | LFA 汇总 | `show ip ospf fast-reroute per-prefix` | `Protected by LFA` 大于 0 |
| 负向检查 | 负向检查 | `show ip ospf fast-reroute per-prefix` | 不出现 `4.4.4.4/32 link+node 2.2.2.2 10.0.1.3` |
| LFA 类型检查 | LFA 类型检查 | `show ip ospf fast-reroute per-prefix` | `4.4.4.4/32 node 2.2.2.2 10.0.1.3` |
| 流量前缀检查 | 流量前缀检查 | `show ip route 203.0.113.2`、`show ip ospf fast-reroute per-prefix` | 主下一跳 `10.0.1.2`；`203.0.113.0/24 node 2.2.2.2 10.0.1.3` |
| RIB 备份检查 | RIB 备份检查 | `show ip route 4.4.4.4` | 主下一跳 `10.0.1.2`，`repair path: 10.0.1.3 via` |
| 转发基线 | 转发基线 | `ping 4.4.4.4` | `0% packet loss` |
| 恢复 | B 恢复 | DUTB 的 PortA、PortB `no shutdown` | B 重新加入共享网段和 B-D 链路 |
| 恢复 | 邻居恢复 | `show ip ospf neighbor` | A 上重新出现 `10.0.1.2`，状态 `Full` |
| 恢复 | 主路径恢复 | `show ip route 4.4.4.4` | 下一跳回到 `10.0.1.2` |
| 恢复 | LFA 恢复 | `show ip ospf fast-reroute per-prefix` | `4.4.4.4/32 node 2.2.2.2 10.0.1.3` |
| 恢复 | 转发恢复 | `ping 4.4.4.4` | `0% packet loss` |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |
| 观测 | 观测与判定 | 按 4.4 执行 | 见 4.4 判据 |

### 4.3 流量参数

- 发送方式：无
- 发送端口：
- 接收端口：-
- 报文特征（含帧长）：无；帧长按测试仪默认
- 发送模式与速率：Burst，每 burst 1 帧，burst 间隔 1ms
- 发送数量 / 时长：无

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | `show ip ospf neighbor` | 基线邻居 `Full`；A 与 B、C 均 Full；节点故障后 B 邻居消失 |
| 协议状态面 | `show bfd session detail` | A/D 各 2 条、B/C 各 3 条 BFD 会话 `Up` |
| 表项面（LFA） | `show ip ospf fast-reroute per-prefix` | `4.4.4.4/32` 和 `203.0.113.0/24` 的 Type 为 `node`，备份下一跳 `10.0.1.3` |
| 表项面（RIB） | `show ip route 4.4.4.4` | 主下一跳 `10.0.1.2`，`repair path: 10.0.1.3 via` |
| 转发面 | 测试仪 1 包/ms 收发统计 | 接收数 > 4950，丢包 <50 |
| 恢复 / 资源面 | 恢复 B 后复查邻居、路由、LFA 明细 | 全部回到基线 |

判定规则：

- 步骤 1 至 9：邻居 `Full`，BFD 会话 `Up`，主下一跳 `10.0.1.2`，`4.4.4.4/32` 和 `203.0.113.0/24` 的 LFA 为 `node 2.2.2.2 10.0.1.3`，RIB `repair path` 为 `10.0.1.3`，`ping 4.4.4.4` 为 `0% packet loss`。
- 节点故障后：A 的 `10.0.1.2` 邻居消失，`4.4.4.4` 和 `203.0.113.2` 下一跳切到 `10.0.1.3`，`ping 4.4.4.4` 为 `0% packet loss`。
- 转发面：接收数 > 4950，即 1 包/ms 下丢包少于 50 个（BFD + LFA 切换 <50ms）。
- 恢复后：邻居、BFD、主路径和 LFA 明细回到基线。

## 5. 清理

DUTA~DUTD 按各自接口清理 OSPF、L3 地址、开销、Loopback 和静态 ARP；共享网段接口额外清理 `ip ospf priority`；DUTE 清理 VLAN 和 access 配置。

```text
configure terminal
no router ospf
interface PortA
no shutdown
no ip ospf cost
no ip ospf priority
no ip ospf bfd
no bfd interval
no ip ospf network
no ip address
switchport
exit
interface PortB
no shutdown
no ip ospf cost
no ip ospf bfd
no bfd interval
no ip ospf network
no ip address
switchport
exit
no interface loopback0
end
```

DUTE：

```text
configure terminal
vlan database
no vlan 2
exit
interface PortA
no switchport access vlan
switchport mode access
no shutdown
exit
interface PortB
no switchport access vlan
switchport mode access
no shutdown
exit
interface PortC
no switchport access vlan
switchport mode access
no shutdown
end
```

清理后检查：

```text
show running-config | include router ospf
show running-config | include fast-reroute
show running-config | include switchport access vlan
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
| 协议状态面 | 见 4.4 判据 |  |  |  |
| 表项面（LFA） | 见 4.4 判据 |  |  |  |
| 表项面（RIB） | 见 4.4 判据 |  |  |  |
| 转发面 | 见 4.4 判据 |  |  |  |
| 恢复 / 资源面 | 见 4.4 判据 |  |  |  |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0140` |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
