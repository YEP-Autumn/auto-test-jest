# link+node LFA 在链路故障和节点故障下 1 包/ms 流量丢包均少于 50 个

## 1. 基本信息

- 用例编号：`0130`
- 用例标题：link+node LFA 在链路故障和节点故障下 1 包/ms 流量丢包均少于 50 个
- 所属特性 / 分组：`05-IP_ROUTE` / `OSPF配置` / `OSPF LFA`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 按实际执行环境填写；拓扑后端：能建立 `five_devices_topo_links_type_4`；测试仪：支持 burst 发送与抓包计数；BFD：支持 `ip ospf bfd` 和 `bfd interval` |
| 软件版本 | `show ip route` 输出 `repair path` |
| License | 无 |
| 端口数量 | 5 台 DUT，A~E |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
                             +--------+                   +--------+
    +------------ <=> PortC--|  DUTB  |--PortB <=> PortA--|  DUTC  |--PortC <=> StreamPort.B
    |                        +---+----+                   +---+----+
    |                            |                            |
    |                          PortA                        PortB
    |                            |                            |
  PortB                        PortA                        PortB
    |                            |                            |
+---+----+                   +---+----+                   +---+----+
|  DUTD  |--PortA <=> PortB--|  DUTA  |--PortC <=> PortA--|  DUTE  |
+--------+                   +---+----+                   +--------+
                                 |
                               PortD <=> StreamPort.A
```

| 链路 | 网段 | 端点地址 | 出方向开销 |
| --- | --- | --- | --- |
| 逻辑端口 A ↔ DUTA PortD | 198.51.100.0/24 | A 侧 198.51.100.1，测试仪 198.51.100.2 | — |
| A-B 主链路 | 10.0.12.0/24 | A=10.0.12.1，B=10.0.12.2 | 1 / 1 |
| B-C | 10.0.23.0/24 | B=10.0.23.1，C=10.0.23.2 | 1 / 1 |
| A-D | 10.0.14.0/24 | A=10.0.14.1，D=10.0.14.2 | 10 / 10 |
| D-B | 10.0.24.0/24 | D=10.0.24.1，B=10.0.24.2 | 10 / 10 |
| A-E | 10.0.15.0/24 | A=10.0.15.1，E=10.0.15.2 | 5 / 5 |
| E-C | 10.0.35.0/24 | E=10.0.35.1，C=10.0.35.2 | 5 / 5 |
| DUTC PortC ↔ 逻辑端口 B | 203.0.113.0/24 | C 侧 203.0.113.1，测试仪 203.0.113.2 | — |
| Loopback0 | 主机路由 | A=1.1.1.1/32，B=2.2.2.2/32，C=3.3.3.3/32，D=4.4.4.4/32，E=5.5.5.5/32 | 1 |

## 3. 预置条件

### 3.1 初始状态

- 初始状态：接口处于默认二层状态；OSPF 进程、Loopback、L3 地址、接口开销、静态 ARP 和 LFA 配置为空；组网环境已按第 2 章建立并启用对应链路，5 台 DUT 的 OSPF 邻居可达；DUTC 配置静态 ARP `203.0.113.2 -> 0002.0002.0002`，用于把流量送到测试仪

## 4. 测试步骤与预期结果

### 4.1 配置

> BFD 公共配置：A~E 的每个 OSPF 三层接口在 `ip ospf network point-to-point` 之后增加以下两行；下文各 DUT 的配置块为简洁起见不再重复列出。
>
> ```text
> bfd interval mintx 3 minrx 3 multiplier 3
> ip ospf bfd
> ```

DUTA：

```text
configure terminal
interface PortA
no switchport
no shutdown
ip address 10.0.12.1/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface PortB
no switchport
no shutdown
ip address 10.0.14.1/24
ip ospf network point-to-point
ip ospf cost 10
exit
interface PortC
no switchport
no shutdown
ip address 10.0.15.1/24
ip ospf network point-to-point
ip ospf cost 5
exit
interface PortD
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
no shutdown
ip address 10.0.12.2/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface PortB
no switchport
no shutdown
ip address 10.0.23.1/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface PortC
no switchport
no shutdown
ip address 10.0.24.2/24
ip ospf network point-to-point
ip ospf cost 10
exit
interface loopback0
ip address 2.2.2.2/32
no shutdown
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
no shutdown
ip address 10.0.23.2/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface PortB
no switchport
no shutdown
ip address 10.0.35.2/24
ip ospf network point-to-point
ip ospf cost 5
exit
interface PortC
no switchport
no shutdown
ip address 203.0.113.1/24
exit
interface loopback0
ip address 3.3.3.3/32
no shutdown
exit
arp 203.0.113.2 0002.0002.0002
router ospf
router-id 3.3.3.3
network 10.0.23.0/24 area 0
network 10.0.35.0/24 area 0
network 203.0.113.0/24 area 0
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
no shutdown
ip address 10.0.14.2/24
ip ospf network point-to-point
ip ospf cost 10
exit
interface PortB
no switchport
no shutdown
ip address 10.0.24.1/24
ip ospf network point-to-point
ip ospf cost 10
exit
interface loopback0
ip address 4.4.4.4/32
no shutdown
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
no shutdown
ip address 10.0.15.2/24
ip ospf network point-to-point
ip ospf cost 5
exit
interface PortB
no switchport
no shutdown
ip address 10.0.35.1/24
ip ospf network point-to-point
ip ospf cost 5
exit
interface loopback0
ip address 5.5.5.5/32
no shutdown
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
| 邻居检查 | 邻居检查 | `show ip ospf neighbor` | A~E 的所有直连邻居 `Full` |
| BFD 基线 | BFD 基线 | `show bfd session detail` | A/B 各 3 条、C/D/E 各 2 条 `Session State : Up` |
| 主路径检查 | 主路径检查 | `show ip ospf route`、`show ip route 3.3.3.3` | 存在 `3.3.3.3/32`，主下一跳 `10.0.12.2` |
| LFA 基线 | LFA 基线 | `show ip ospf fast-reroute per-prefix` | `3.3.3.3/32` 为 `link+node 2.2.2.2 10.0.15.2` |
| RIB 备份检查 | RIB 备份检查 | `show ip route 3.3.3.3` | `repair path: 10.0.15.2 via` |
| 负向检查 | 负向检查 | `show ip ospf fast-reroute per-prefix` | 不出现 `3.3.3.3/32 ... 10.0.14.2` 的备份条目 |
| 转发基线 | 转发基线 | `ping 3.3.3.3` | `0% packet loss` |
| 恢复 | 周期 1 恢复 | DUTB 的 PortA `no shutdown` | A-B 邻居重新 `Full`，主路径回切 |
| 恢复 | 周期 1 复查 | `show ip route 3.3.3.3`、`show ip ospf fast-reroute per-prefix` | 主下一跳 `10.0.12.2`，LFA `link+node 2.2.2.2 10.0.15.2` |
| 恢复 | 周期 2 恢复 | DUTB 的 PortA、PortB、PortC `no shutdown` | B 重新加入 OSPF |
| 恢复 | 周期 2 复查 | `show ip route 3.3.3.3`、`show ip ospf fast-reroute per-prefix` | 主下一跳 `10.0.12.2`，LFA 和 `repair path` 回到基线 |
| 恢复 | 转发恢复 | `ping 3.3.3.3` | `0% packet loss` |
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
| 协议状态面 | `show ip ospf neighbor` | 基线 A~E 邻居 `Full`；故障后 B 相关邻居按场景断开；恢复后重新 `Full` |
| 协议状态面 | `show bfd session detail` | 基线各 DUT 的 OSPF BFD 会话均为 `Up` |
| 表项面（LFA） | `show ip ospf fast-reroute per-prefix` | `3.3.3.3/32` 为 `link+node 2.2.2.2 10.0.15.2` |
| 表项面（RIB） | `show ip route 3.3.3.3` | 主下一跳 `10.0.12.2`，`repair path: 10.0.15.2 via` |
| 转发面（周期 1） | 测试仪 1 包/ms 收发统计 | 接收数 > 4950 |
| 转发面（周期 2） | 测试仪 1 包/ms 收发统计 | 接收数 > 4950 |
| 恢复 / 资源面 | 每个周期恢复后复查路由、LFA 明细与 ping | 主路径和 LFA 回到基线 |

判定规则：

- 步骤 1 至 7：邻居 `Full`，BFD 会话 `Up`，主下一跳 `10.0.12.2`，`3.3.3.3/32` 的 LFA 为 `link+node 2.2.2.2 10.0.15.2`，RIB `repair path` 为 `10.0.15.2`，`ping 3.3.3.3` 为 `0% packet loss`。
- 周期 1 链路故障后：A 到 `3.3.3.3` 和 `203.0.113.2` 的下一跳均为 `10.0.15.2`，`ping 3.3.3.3` 为 `0% packet loss`，接收数 > 4950。
- 周期 1 恢复后：A-B 邻居重新 `Full`，主下一跳回到 `10.0.12.2`，LFA 明细和 RIB `repair path` 回到 `10.0.15.2`。
- 周期 2 节点故障后：A 到 `3.3.3.3` 和 `203.0.113.2` 的下一跳均为 `10.0.15.2`，`ping 3.3.3.3` 为 `0% packet loss`，接收数 > 4950。
- 周期 2 恢复后：邻居、主路径、LFA 明细和 `repair path` 均回到基线。

## 5. 清理

以 DUTA 为例，其余设备按各自接口和 Loopback 对称执行。仅对实际配置过 `ip ospf cost`、`ip ospf bfd`/`bfd interval` 的接口执行对应 `no` 命令。

```text
configure terminal
no router ospf
interface PortA
no shutdown
no ip ospf cost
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
interface PortC
no shutdown
no ip ospf cost
no ip ospf bfd
no bfd interval
no ip ospf network
no ip address
switchport
exit
interface PortD
no shutdown
no ip address
switchport
exit
no interface loopback0
end
```

DUTC 需额外执行 `no arp 203.0.113.2`。清理后检查：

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
| 协议状态面 | 见 4.4 判据 |  |  |  |
| 表项面（LFA） | 见 4.4 判据 |  |  |  |
| 表项面（RIB） | 见 4.4 判据 |  |  |  |
| 转发面（周期 1） | 见 4.4 判据 |  |  |  |
| 转发面（周期 2） | 见 4.4 判据 |  |  |  |
| 恢复 / 资源面 | 见 4.4 判据 |  |  |  |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0130` |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
