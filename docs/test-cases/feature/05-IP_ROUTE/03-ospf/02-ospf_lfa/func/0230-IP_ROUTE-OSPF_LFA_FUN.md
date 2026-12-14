# 节点保护 LFA 在主下一跳节点恢复后回切主路径，1 包/ms 流量丢包少于 50 个

## 1. 基本信息

- 用例编号：`0230`
- 用例标题：节点保护 LFA 在主下一跳节点恢复后回切主路径，1 包/ms 流量丢包少于 50 个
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
| D-B | 10.0.24.0/24 | D=10.0.24.1，B=10.0.24.2 | 30 / 30 |
| A-E | 10.0.15.0/24 | A=10.0.15.1，E=10.0.15.2 | 5 / 5 |
| E-C | 10.0.35.0/24 | E=10.0.35.1，C=10.0.35.2 | 5 / 5 |
| DUTC PortC ↔ 逻辑端口 B | 203.0.113.0/24 | C 侧 203.0.113.1，测试仪 203.0.113.2 | — |
| Loopback0 | 主机路由 | A=1.1.1.1/32，B=2.2.2.2/32，C=3.3.3.3/32，D=4.4.4.4/32，E=5.5.5.5/32 | 1 |

## 3. 预置条件

### 3.1 初始状态

- 初始状态：接口处于默认二层状态；OSPF 进程、Loopback、L3 地址、接口开销、静态 ARP 和 LFA 配置为空；组网环境已按第 2 章建立，5 台 DUT 的 OSPF 邻居可达；DUTC 配置静态 ARP `203.0.113.2 -> 0002.0002.0002`，用于把流量送到测试仪

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
interface PortA
no switchport
no shutdown
ip address 10.0.12.1/24
ip ospf network point-to-point
ip ospf cost 1
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface PortB
no switchport
no shutdown
ip address 10.0.14.1/24
ip ospf network point-to-point
ip ospf cost 10
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface PortC
no switchport
no shutdown
ip address 10.0.15.1/24
ip ospf network point-to-point
ip ospf cost 5
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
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

DUTB、DUTC、DUTD、DUTE 按第 2 章地址配置；DUTB 的 PortA/PortB/PortC 分别连接 A、C、D，DUTC 的 PortC 连接测试仪并配置静态 ARP `203.0.113.2 0002.0002.0002`；所有 OSPF 接口使能 BFD 和 `fast-reroute per-prefix enable`。

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 邻居状态 | 邻居状态 | `show ip ospf neighbor` | 5 台设备邻居均为 `Full` |
| BFD 会话 | BFD 会话 | `show bfd session detail` | 各接口 BFD 会话均为 `Up` |
| 主路径 | 主路径 | `show ip route 3.3.3.3` | 主下一跳为 `10.0.12.2`，`repair path` 为 `10.0.15.2` |
| LFA 明细 | LFA 明细 | `show ip ospf fast-reroute per-prefix` | `3.3.3.3/32` 为 `link+node`，备份下一跳为 `10.0.15.2` |
| 连通性 | 连通性 | `ping 3.3.3.3` | `0% packet loss` |
| 预注入节点故障 | 预注入节点故障 | DUTB 的 PortA/PortB/PortC 执行 `shutdown` | 路由切到 `10.0.15.2`，`ping 3.3.3.3` 为 `0%` |
| 恢复 B 节点（整体恢复） | 恢复 B 节点（整体恢复） | 同时 `no shutdown` PortA/PortB/PortC，等待 10s | 邻接重建、主路径回切 |
| 启动流量与抓包 | 启动流量与抓包 | 见 4.3 | 发送 40000 个报文，覆盖回切时刻 |
| 参数校验与收尾 | 参数校验与收尾 | 见 4.3 | 回切丢包少于 50 个 |
| 恢复 | B 节点恢复 | DUTB PortA/PortB/PortC 执行 `no shutdown` | 邻居 `Full`，主用路径就绪后自动回切 |
| 恢复 | 回切丢包 | 逻辑端口 B 抓包统计 | 小于 50 个（约 50ms） |
| 恢复 | 连通性恢复 | `ping 3.3.3.3` | `0% packet loss` |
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
| 协议状态面 | `show ip ospf neighbor` | 故障前 `Full`；节点下线后邻居消失；恢复后重新 `Full` |
| BFD 会话面 | `show bfd session detail` | 故障前各 OSPF 接口 BFD 会话均为 `Up` |
| LFA 明细面 | `show ip ospf fast-reroute per-prefix` | 基线 `link+node` 备份为 `10.0.15.2`；恢复后回到基线 |
| 表项面 | `show ip route 3.3.3.3`、`show ip route 203.0.113.2` | 故障后 `10.0.15.2`；恢复后 `10.0.12.2` |
| 转发面 | 逻辑端口 B 抓包统计、`ping 3.3.3.3` | 接收匹配数大于 39950；ping 丢包率为 0% |
| 恢复 / 资源面 | 恢复后的邻居、路由与 LFA 明细 | 邻居、主路径和 LFA 均恢复；回切应在主用路径 A-B-C 就绪后发生 |

判定规则：

- 4.2 步骤 1 至 5 全部满足：邻居 `Full`，BFD `Up`，主下一跳 `10.0.12.2`，LFA 为 `link+node` 且备份 `10.0.15.2`，`ping 3.3.3.3` 丢包率为 0%。
- 4.2 步骤 6 满足：B 节点下线后，`3.3.3.3/32` 和 `203.0.113.0/24` 下一跳为 `10.0.15.2`，`ping 3.3.3.3` 丢包率为 0%。
- 4.3 满足：发送 40000 个，接收匹配大于 39950 个，回切丢包小于 50 个；回切必须发生在主用路径 A-B-C 完全就绪之后，任意时刻都不应丢包；回切后邻居、主路径和 LFA 明细恢复，`ping 3.3.3.3` 丢包率为 0%。

## 5. 清理

五台设备删除 OSPF 进程、Loopback、接口地址、静态 ARP，并将测试仪接入接口恢复二层状态。清理后检查：

```text
show running-config | include router ospf
show running-config | include fast-reroute
show running-config | include arp 203.0.113.2
show ip ospf processes-count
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
| 表项面 | 见 4.4 判据 |  |  |  |
| 转发面 | 见 4.4 判据 |  |  |  |
| 恢复 / 资源面 | 见 4.4 判据 |  |  |  |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0230` |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
