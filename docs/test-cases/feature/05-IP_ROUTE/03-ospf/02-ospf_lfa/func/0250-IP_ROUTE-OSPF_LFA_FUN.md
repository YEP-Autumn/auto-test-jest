# 仅 link 保护时主下一跳设备整体下线，LFA 备份路径失效并记录流量丢包时间

## 1. 基本信息

- 用例编号：`0250`
- 用例标题：仅 link 保护时主下一跳设备整体下线，LFA 备份路径失效并记录流量丢包时间
- 所属特性 / 分组：`05-IP_ROUTE` / `OSPF配置` / `OSPF LFA`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 按实际执行环境填写；测试仪：支持按 1ms 间隔逐包发送和收包统计；BFD：支持 `ip ospf bfd` 和 `bfd interval` |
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

| 链路                    | 网段            | 端点地址                                                             | 出方向开销   |
| ----------------------- | --------------- | -------------------------------------------------------------------- | ------------ |
| 逻辑端口 A ↔ DUTA PortD | 198.51.100.0/24 | A 侧 198.51.100.1，测试仪 198.51.100.2                               | —            |
| A-B 主链路              | 10.0.12.0/24    | A=10.0.12.1，B=10.0.12.2                                             | A 1，B 1     |
| B-C                     | 10.0.23.0/24    | B=10.0.23.1，C=10.0.23.2                                             | B 1，C 1     |
| A-D                     | 10.0.14.0/24    | A=10.0.14.1，D=10.0.14.2                                             | A 10，D 10   |
| D-B                     | 10.0.24.0/24    | D=10.0.24.1，B=10.0.24.2                                             | D 10，B 10   |
| A-E                     | 10.0.15.0/24    | A=10.0.15.1，E=10.0.15.2                                             | A 10，E 10   |
| E-C                     | 10.0.35.0/24    | E=10.0.35.1，C=10.0.35.2                                             | E 100，C 100 |
| DUTC PortC ↔ 逻辑端口 B | 203.0.113.0/24  | C 侧 203.0.113.1，测试仪 203.0.113.2                                 | —            |
| Loopback0               | 主机路由        | A=1.1.1.1/32，B=2.2.2.2/32，C=3.3.3.3/32，D=4.4.4.4/32，E=5.5.5.5/32 | 1            |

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
ip ospf cost 10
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
exit
interface PortB
no switchport
no shutdown
ip address 10.0.35.2/24
ip ospf network point-to-point
ip ospf cost 100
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
ip ospf cost 10
exit
interface PortB
no switchport
no shutdown
ip address 10.0.35.1/24
ip ospf network point-to-point
ip ospf cost 100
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
| 邻居基线 | 邻居基线 | `show ip ospf neighbor` | A~E 邻居均为 `Full` |
| BFD 会话基线 | BFD 会话基线 | `show bfd session detail` | A/B 各 3 条单跳 BFD 会话均为 `Session State : Up` |
| 主路径基线 | 主路径基线 | `show ip route 203.0.113.2` | 下一跳为 `10.0.12.2` |
| LFA 保护基线 | LFA 保护基线 | `show ip ospf fast-reroute per-prefix` | `3.3.3.3/32` 为 `link 2.2.2.2 10.0.14.2` |
| 确认 E 未被选为 LFA | 确认 E 未被选为 LFA | `show ip ospf fast-reroute per-prefix` | 目标前缀不再同时出现 `10.0.15.2` 作为备份下一跳 |
| RIB repair path 基线 | RIB repair path 基线 | `show ip route 3.3.3.3` | 主下一跳 `10.0.12.2`，`repair path: 10.0.14.2` |
| 连通性基线 | 连通性基线 | `ping 3.3.3.3` | `0% packet loss` |
| 周期 1：B 侧 A-B 链路故障 | 周期 1：B 侧 A-B 链路故障 | 见 4.3 | BFD 约 9ms 检测，LFA 经 A-D-B-C，丢包少于 50 个 |
| 恢复 A-B 链路 | 恢复 A-B 链路 | B 的 `PortA` 执行 `no shutdown` | 路由和 LFA 回到基线 |
| 周期 2：B 设备整体下线 | 周期 2：B 设备整体下线 | 见 4.3 | BFD 快速检测，原 link 保护失效，重收敛到 A-E-C |
| 恢复 B 设备 | 恢复 B 设备 | B 的 `PortA/PortB/PortC` 执行 `no shutdown` | 邻居、主路径和 link 保护回到基线 |
| 恢复 | 恢复 A-B 链路 | DUTB `PortA` 执行 `no shutdown` | 下一跳回到 `10.0.12.2`，LFA 回到 `link ... 10.0.14.2` |
| 恢复 | 恢复 B 设备 | DUTB `PortA/PortB/PortC` 执行 `no shutdown` | A 与 B 邻居重新 `Full`，BFD 会话恢复 |
| 恢复 | 恢复后主路径 | `show ip route 203.0.113.2` | 下一跳回到 `10.0.12.2` |
| 恢复 | 恢复后 LFA | `show ip ospf fast-reroute per-prefix` | `3.3.3.3/32` 回到 `link 2.2.2.2 10.0.14.2` |
| 恢复 | 恢复后连通性 | `ping 3.3.3.3` | `0% packet loss` |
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
| 协议状态面 | `show ip ospf neighbor` | 基线全 `Full`；B 下线后 A-B 邻居消失；恢复后重新 `Full` |
| BFD 会话面 | `show bfd session detail` | 基线 A/B 各 3 条会话 `Up`；B 下线后 A-B 会话中断；恢复后重新 `Up` |
| LFA 明细面 | `show ip ospf fast-reroute per-prefix` | 基线为 `link 2.2.2.2 10.0.14.2`；B 下线后该条目撤销 |
| 表项面（OSPF 路由） | `show ip ospf route` | 基线存在 `3.3.3.3/32`，主路径经 B |
| 表项面（RIB） | `show ip route 3.3.3.3`、`show ip route 203.0.113.2` | 基线 `10.0.12.2`；B 下线后 `10.0.15.2`；恢复后回到 `10.0.12.2` |
| 转发面 | 逻辑端口 B 抓包统计、`ping 3.3.3.3` | 周期 1 丢包 <50 个；周期 2 7.5s 内恢复；恢复后 ping 0% |
| 恢复 / 资源面 | 恢复后再次查询邻居、BFD、路由和 LFA 明细 | 邻居 `Full`，BFD `Up`，主路径和 `repair path` 回到基线 |

判定规则：

- 基线：A~E 邻居 `Full`；A/B 各 3 条 BFD 会话 `Up`；`show ip route 203.0.113.2` 下一跳为 `10.0.12.2`；`3.3.3.3/32` 的 LFA 为 `link 2.2.2.2 10.0.14.2`；`show ip route 3.3.3.3` 的 `repair path` 为 `10.0.14.2`；`ping 3.3.3.3` 丢包率为 0%。
- 周期 1：DUTB 关闭 `PortA` 后，BFD 约 9ms 检测中断，`203.0.113.2` 下一跳为 `10.0.14.2`，`ping 3.3.3.3` 为 0%；发送 6000 个，接收匹配大于 5950 个，丢包小于 50 个（实测约 9ms）。
- 周期 2：DUTB 三个三层接口全部 `shutdown` 后，BFD 快速检测，A 上 B 邻居消失，原 link 保护明细被撤销，`3.3.3.3` 和 `203.0.113.2` 下一跳变为 `10.0.15.2`，`ping 3.3.3.3` 为 0%；发送 12000 个，接收匹配大于 4500 个（7.5s 内恢复）。实际丢包数按 1 包/ms 折算为中断毫秒数，写入执行记录。
- 恢复：B 的 PortA 和全部接口恢复后，邻居重新 `Full`，BFD 会话恢复，主路径回到 `10.0.12.2`，LFA 回到 `link 2.2.2.2 10.0.14.2`，`ping 3.3.3.3` 为 0%。

## 5. 清理

先确保所有被 `shutdown` 的接口恢复 `no shutdown`，再删除 OSPF 进程、接口地址和 Loopback。仅对实际配置过 `ip ospf cost` 的接口执行 `no ip ospf cost`。

DUTA：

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
interface PortD
no shutdown
no ip address
switchport
exit
no interface loopback0
end
```

DUTB：

```text
configure terminal
no router ospf
interface PortA
no shutdown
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

DUTC：

```text
configure terminal
no router ospf
interface PortA
no shutdown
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
no ip address
switchport
exit
no arp 203.0.113.2
no interface loopback0
end
```

DUTD：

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
no interface loopback0
end
```

DUTE：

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
no interface loopback0
end
```

清理后检查：

```text
show running-config | include router ospf
show running-config | include fast-reroute
show running-config | include ip ospf cost
show running-config | include arp 203.0.113.2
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
| BFD 会话面 | 见 4.4 判据 |  |  |  |
| LFA 明细面 | 见 4.4 判据 |  |  |  |
| 表项面（OSPF 路由） | 见 4.4 判据 |  |  |  |
| 表项面（RIB） | 见 4.4 判据 |  |  |  |
| 转发面 | 见 4.4 判据 |  |  |  |
| 恢复 / 资源面 | 见 4.4 判据 |  |  |  |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0250` |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
