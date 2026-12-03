# Broadcast 共享网段下 node-only LFA 的 Type 验证与节点故障快速倒换

> 本文依据 `docs/spec/test-case-template.md` 编写；文档中的子用例与用例编号一一对应。
> 自动化实现：`0046-IP_ROUTE-OSPF_LFA.test.ts`（可选，手工执行时省略）

## 1. 基本信息

- 用例编号：`0046`
- 用例标题：Broadcast 共享网段下 node-only LFA 的 Type 验证与节点故障快速倒换
- 所属特性 / 分组：`05-IP_ROUTE` / `OSPF配置` / `OSPF LFA`
- 级别 / 类型：P1 / 性能
- 执行方式：自动化工具 + 测试仪
- 预估耗时：约 6 分钟
- 关联：`test/feature/05-IP_ROUTE/03-ospf/02-ospf_lfa/`；设计模板见 [test-case-template.md](../../../../../spec/test-case-template.md)

### 1.1 标准依据

| 标准 / RFC | 条款 | 本用例验证的要求 |
| --- | --- | --- |
| RFC 2328 | 10.1、10.5、12 | Broadcast 网络类型的 Hello、DR/BDR 选举与邻居状态机 |
| RFC 5286 | 1、2、3 | 链路保护与节点保护的定义；多路访问网段上的节点保护 LFA |
| RFC 5880 | 4、6 | BFD 会话建立与快速故障检测 |
| RFC 5881 | 3 | 共享网段/点对点接口上的单跳 IPv4 BFD |
| RFC 6571 | 3 | LFA 在 Broadcast 多路访问拓扑中的适用性 |

### 1.2 能力前提

| 项 | 要求 | 说明 |
| --- | --- | --- |
| 设备能力 / 版本 | 按实际执行环境填写 | 以 CLI 是否接受命令为准 |
| 端口形态 | 5 台 DUT，A~E | A/B/C 为 S/E/N，D 为目的，E 为中心二层交换机 |
| 拓扑后端 | 能建立 `five_devices_topo_links_type_5` | 邻居无法 `Full` 时标记 `Blocked` |
| 二层能力 | DUTE 支持 `vlan database`、`switchport access vlan` | 用于构造共享广播域 |
| BFD | 支持 `ip ospf bfd` 和 `bfd interval` | 共享网段和点对点接口均启用单跳 BFD |
| 测试仪 | 支持 burst 发送与抓包计数 | 至少两个逻辑端口；按 IPv4 五元组匹配 |
| 软件版本 | `show ip ospf fast-reroute per-prefix` 输出 `Type` 列 | 无 `Type` 列时标记 `Blocked` |
| 软件版本 | `show ip route` 输出 `repair path` | 无该回显时标记 `Blocked` |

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

拓扑名称 / 来源：`five_devices_topo_links_type_5`（内置拓扑）。

| 链路 | 网段 | 端点地址 | 网络类型 / 开销 |
| --- | --- | --- | --- |
| 共享广播域（A/B/C 经 DUTE） | 10.0.1.0/24 | A=10.0.1.1，B=10.0.1.2，C=10.0.1.3 | broadcast；A/B 开销 1，C 开销 3（非对称） |
| B-D | 10.0.2.0/24 | B=10.0.2.1，D=10.0.2.2 | point-to-point / 1 |
| C-D | 10.0.3.0/24 | C=10.0.3.1，D=10.0.3.2 | point-to-point / 2 |
| 逻辑端口 A ↔ DUTA PortB | 198.51.100.0/24 | A 侧 198.51.100.1，测试仪 198.51.100.2 | — |
| DUTD PortC ↔ 逻辑端口 B | 203.0.113.0/24 | D 侧 203.0.113.1，测试仪 203.0.113.2 | — |
| Loopback0 | 主机路由 | A=1.1.1.1/32，B=2.2.2.2/32，C=3.3.3.3/32，D=4.4.4.4/32 | 1 |

目的前缀 `4.4.4.4/32` 的路径与 LFA 条件：

- 主路径 A-B-D，开销 `1 + 1 + 1 = 3`，主下一跳为 B。
- C 的候选路径 A-C-D，A 侧总开销 `1 + 2 + 1 = 4`。
  - C 的共享网段接口开销为 3，因此 `D(C,D) = 2 + 1 = 3`，`D(C,A) = 3`，`D(C,B) = 3`；
  - 链路保护不等式：`D(C,D) = 3 < D(C,A) + D(A,D) = 3 + 3 = 6` 成立；
  - 节点保护不等式：`D(C,D) = 3 < D(C,B) + D(B,D) = 3 + 2 = 5` 成立；
  - C 到 D 的路径为直连 C-D，不经过主下一跳节点 B，满足节点保护；
  - A 到 C 与 A 到 B 使用同一个 Broadcast 共享网段，备份流量仍经过该网段，因此不满足链路保护。
- 因此该 LFA 属于 **node-protecting、非 link-protecting**，设备 `Type` 应为 `node`。

## 3. 预置条件

### 3.1 协议基线参数

| 参数 | 取值 | 说明 |
| --- | --- | --- |
| OSPF 进程 | 0（`router ospf`） | 同一 VRF 仅支持一个进程 |
| Area | 0 | 全部链路和 Loopback 均在 Area 0 |
| 共享网段网络类型 | `ip ospf network broadcast` | A/B/C 的共享接口 |
| 点对点网络类型 | `ip ospf network point-to-point` | B-D、C-D |
| Router ID | A=1.1.1.1 ～ D=4.4.4.4 | 与 Loopback0 一致 |
| Hello / Dead | 10s / 40s | 设备默认值 |
| LFA | `fast-reroute per-prefix enable` | A~D 全部使能 |
| BFD | `ip ospf bfd` | 共享网段和点对点接口均使能 |
| BFD 检测 | `bfd interval mintx 3 minrx 3 multiplier 3` | 收发包间隔 3ms，检测倍数 3，故障检测约 9ms |
| DR/BDR | B priority 100，C priority 50，A priority 1 | B 为 DR、C 为 BDR、A 为 DROther，保证 A 与 B、C 均为 Full |
| 二层交换 | `vlan 2`，A/B/C 三个端口均为 access | DUTE 作为中心交换机 |

### 3.2 初始状态

- 接口处于默认二层状态；OSPF 进程、Loopback、L3 地址、接口开销、静态 ARP、VLAN、BFD 和 LFA 配置为空。
- 拓扑后端已建立 `five_devices_topo_links_type_5`，DUTE 已按第 2 章作为二层交换机接入。
- DUTD 配置静态 ARP `203.0.113.2 -> 0002.0002.0002`，用于把流量送到测试仪。
- 现场保留：默认清理。

### 3.3 流量参数

| 参数 | 取值 | 说明 |
| --- | --- | --- |
| 发送端口 | 逻辑端口 A | 接入 DUTA PortB，源地址 198.51.100.2 |
| 接收端口 | 逻辑端口 B | 从 DUTD PortC 收包，目的地址 203.0.113.2 |
| 报文 | IPv4/UDP，198.51.100.2 → 203.0.113.2，UDP 1234 → 5678 | 目的地址属于受保护前缀 `203.0.113.0/24` |
| 发送模式 | Burst，每 burst 1 帧，burst 间隔 1ms | burst 内按 1000 帧/秒发送，等效 1 包/ms |
| 发送数量 | 5000 个 | 约 5s，故障点位于发流开始后约 4s |
| 故障注入点 | 发流开始后约 4s | 前 4s 为正常转发，后段覆盖 BFD + LFA 切换 |
| 接收判定 | 逻辑端口 B 抓包，按 IPv4 五元组匹配 | 接收数 > 4950，即丢包少于 50 个 |
| 控制报文处理 | DUTD 静态 ARP；抓包按 IPv4 五元组过滤 | 避免 OSPF、ARP、BFD 报文被计入 |

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA（S）：

```text
configure terminal
interface <PortA>
no switchport
no shutdown
ip address 10.0.1.1/24
ip ospf network broadcast
ip ospf cost 1
ip ospf priority 1
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface <PortB>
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
interface <PortA>
no switchport
no shutdown
ip address 10.0.1.2/24
ip ospf network broadcast
ip ospf cost 1
ip ospf priority 100
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface <PortB>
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
interface <PortA>
no switchport
no shutdown
ip address 10.0.1.3/24
ip ospf network broadcast
ip ospf cost 3
ip ospf priority 50
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface <PortB>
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
interface <PortA>
no switchport
no shutdown
ip address 10.0.2.2/24
ip ospf network point-to-point
ip ospf cost 1
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface <PortB>
no switchport
no shutdown
ip address 10.0.3.2/24
ip ospf network point-to-point
ip ospf cost 2
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface <PortC>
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
interface <PortA>
switchport mode access
switchport access vlan 2
no shutdown
exit
interface <PortB>
switchport mode access
switchport access vlan 2
no shutdown
exit
interface <PortC>
switchport mode access
switchport access vlan 2
no shutdown
end
```

### 4.2 基线检查与执行顺序

| 顺序 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 1 | 邻居检查 | `show ip ospf neighbor` | A/B/C/D 的直连邻居 `Full`；A 与 B、C 均 Full；B 为 DR、C 为 BDR |
| 2 | BFD 基线 | `show bfd session detail` | A/D 各 2 条、B/C 各 3 条 `Session State : Up` |
| 3 | 主路径检查 | `show ip ospf route`、`show ip route 4.4.4.4` | 存在 `4.4.4.4/32`，主下一跳 `10.0.1.2` |
| 4 | LFA 汇总 | `show ip ospf fast-reroute per-prefix` | `Protected by LFA` 大于 0 |
| 5 | 负向检查 | `show ip ospf fast-reroute per-prefix` | 不出现 `4.4.4.4/32 link+node 2.2.2.2 10.0.1.3` |
| 6 | LFA 类型检查 | `show ip ospf fast-reroute per-prefix` | `4.4.4.4/32 node 2.2.2.2 10.0.1.3` |
| 7 | 流量前缀检查 | `show ip route 203.0.113.2`、`show ip ospf fast-reroute per-prefix` | 主下一跳 `10.0.1.2`；`203.0.113.0/24 node 2.2.2.2 10.0.1.3` |
| 8 | RIB 备份检查 | `show ip route 4.4.4.4` | 主下一跳 `10.0.1.2`，`repair path: 10.0.1.3 via` |
| 9 | 转发基线 | `ping 4.4.4.4` | `0% packet loss` |

### 4.3 触发与故障注入

| 触发 | 操作 | 预期 |
| --- | --- | --- |
| 开始打流 | 逻辑端口 A 按 1 包/ms 发送 5000 个报文 | 前 4s 流量经 A-B-D 正常转发 |
| 节点故障 | DUTB 的 PortA、PortB 全部 `shutdown` | B 退出共享网段，同时断开 B-D |
| 快速检测 | BFD（3ms × 3）检测 A-B 邻居中断 | A 不再等待 OSPF Dead 定时器 |
| 邻居拆除 | `show ip ospf neighbor` | A 上的 `10.0.1.2` 邻居消失 |
| 路径切换 | `show ip route 4.4.4.4`、`show ip route 203.0.113.2` | 下一跳切到 `10.0.1.3`（C） |
| 连通性 | `ping 4.4.4.4` | `0% packet loss` |
| 收包统计 | 逻辑端口 B 抓包 | 接收数 > 4950，即丢包少于 50 个（<50ms） |

### 4.4 恢复

| 恢复动作 | 命令 | 预期 |
| --- | --- | --- |
| B 恢复 | DUTB 的 PortA、PortB `no shutdown` | B 重新加入共享网段和 B-D 链路 |
| 邻居恢复 | `show ip ospf neighbor` | A 上重新出现 `10.0.1.2`，状态 `Full` |
| 主路径恢复 | `show ip route 4.4.4.4` | 下一跳回到 `10.0.1.2` |
| LFA 恢复 | `show ip ospf fast-reroute per-prefix` | `4.4.4.4/32 node 2.2.2.2 10.0.1.3` |
| 转发恢复 | `ping 4.4.4.4` | `0% packet loss` |

### 4.5 观测面

| 观测面 | 命令 / 方法 | 判定 |
| --- | --- | --- |
| 协议状态面 | `show ip ospf neighbor` | 基线邻居 `Full`；A 与 B、C 均 Full；节点故障后 B 邻居消失 |
| 协议状态面 | `show bfd session detail` | A/D 各 2 条、B/C 各 3 条 BFD 会话 `Up` |
| 表项面（LFA） | `show ip ospf fast-reroute per-prefix` | `4.4.4.4/32` 和 `203.0.113.0/24` 的 Type 为 `node`，备份下一跳 `10.0.1.3` |
| 表项面（RIB） | `show ip route 4.4.4.4` | 主下一跳 `10.0.1.2`，`repair path: 10.0.1.3 via` |
| 转发面 | 测试仪 1 包/ms 收发统计 | 接收数 > 4950，丢包 <50 |
| 恢复 / 资源面 | 恢复 B 后复查邻居、路由、LFA 明细 | 全部回到基线 |

### 4.6 判定标准

- 步骤 1 至 9：邻居 `Full`，BFD 会话 `Up`，主下一跳 `10.0.1.2`，`4.4.4.4/32` 和 `203.0.113.0/24` 的 LFA 为 `node 2.2.2.2 10.0.1.3`，RIB `repair path` 为 `10.0.1.3`，`ping 4.4.4.4` 为 `0% packet loss`。
- 节点故障后：A 的 `10.0.1.2` 邻居消失，`4.4.4.4` 和 `203.0.113.2` 下一跳切到 `10.0.1.3`，`ping 4.4.4.4` 为 `0% packet loss`。
- 转发面：接收数 > 4950，即 1 包/ms 下丢包少于 50 个（BFD + LFA 切换 <50ms）。
- 恢复后：邻居、BFD、主路径和 LFA 明细回到基线。
- `Pass`：上述必检项全部满足，且第 5 章清理检查通过。
- `Fail`：设备输出 `link+node` 而非 `node`，或备份下一跳不是 `10.0.1.3`，或节点故障后不可达，或接收数 ≤ 4950。
- `Blocked`：不支持 Broadcast 网络类型、二层交换配置、BFD、`Type` 列或 `repair path` 回显。

## 5. 清理与恢复

DUTA~DUTD 按各自接口清理 OSPF、L3 地址、开销、Loopback 和静态 ARP；共享网段接口额外清理 `ip ospf priority`；DUTE 清理 VLAN 和 access 配置。

```text
configure terminal
no router ospf
interface <PortA>
no shutdown
no ip ospf cost
no ip ospf priority
no ip ospf bfd
no bfd interval
no ip ospf network
no ip address
switchport
exit
interface <PortB>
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
interface <PortA>
no switchport access vlan
switchport mode access
no shutdown
exit
interface <PortB>
no switchport access vlan
switchport mode access
no shutdown
exit
interface <PortC>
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

## 6. 备注 / 标准裁剪

| # | 项 | 说明 |
| --- | --- | --- |
| 1 | 为什么用 Broadcast | 只有共享多路访问网段才能让备份邻居 C 与主下一跳 B 处于同一“链路”，从而构造 node-protecting、非 link-protecting 的 LFA |
| 2 | Type 语义 | 若设备输出 `node`，说明它区分 node-only；若输出 `link+node`，说明设备把同网段备份仍视为链路保护，或没有 node-only 类型，应记录为能力差异 |
| 3 | 与 0044 的区别 | 0044 是点对点拓扑，备份路径 A-E-C 同时绕开链路和节点，Type 必然为 `link+node`；本用例依靠共享广播域尝试得到 `node` |
| 4 | 拓扑限制 | 当前拓扑后端只支持 pairwise link，因此用 DUTE 作为中心二层交换机来构造广播域；若二层交换能力不可用，标记 `Blocked` |
| 5 | 快速倒换 | 用例已内置 1 包/ms 流量和 BFD：B 节点下线后由 BFD 触发 `node` LFA，接收数 >4950 即切换 <50ms |

## 7. 执行与结果记录

| 项 | 内容 |
| --- | --- |
| 执行时间 / 执行人 | 2026-12-03 / 自动化执行 |
| 结论 | `Pass` |
| 实际观测 | 共享广播域 A/B/C 邻居全部 `Full`，B 为 DR、C 为 BDR；A/D 各 2 条、B/C 各 3 条 BFD 会话 `Up`。LFA 明细为 `4.4.4.4/32 node 2.2.2.2 10.0.1.3 4`，`203.0.113.0/24` 同样为 `node`，`Protected by LFA : 3`；主路径 `10.0.1.2`，`repair path: 10.0.1.3`。DUTB 的 PortA/PortB 全部 `shutdown` 后，A 的 `10.0.1.2` 邻居消失，`4.4.4.4`/`203.0.113.2` 下一跳切到 `10.0.1.3`，`ping 4.4.4.4` 为 0% 丢包；1 包/ms 发送 5000 包，接收 4990 个，丢包 10 个（约 10ms）。恢复 B 后主路径和 `node` 类型回到基线。 |
| 证据 | 执行日志 `/tmp/opencode/ospf_lfa_0046_traffic.log`（现场留存） |
| 关联缺陷 / 需求 | 无 |

逐条结果（与用例编号一一对应）：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0046` | `Pass` | Broadcast 共享网段上 LFA 类型为 `node`，备份 `10.0.1.3`，Protected by LFA=3；B 节点下线后 BFD 触发切换，接收 4990/5000，丢包约 10ms | 执行日志 / 抓包文件（现场留存） |
