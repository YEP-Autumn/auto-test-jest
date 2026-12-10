# VRF 场景下 OSPF LFA 与 BFD 联动保护切换时 1 包/ms 流量丢包少于 50 个

> 本文依据 `docs/spec/test-case-template.md` 编写；文档中的子用例与用例编号一一对应。
> 自动化实现：`0240-IP_ROUTE-OSPF_LFA_FUN.test.ts`（可选，手工执行时省略）

## 1. 基本信息

- 用例编号：`0240`
- 用例标题：VRF 场景下 OSPF LFA 与 BFD 联动保护切换时 1 包/ms 流量丢包少于 50 个
- 所属特性 / 分组：`05-IP_ROUTE` / `OSPF配置` / `OSPF LFA`
- 级别 / 类型：P1 / 性能
- 执行方式：自动化工具 + 测试仪
- 预估耗时：约 4 分钟
- 关联：`test/feature/05-IP_ROUTE/03-ospf/02-ospf_lfa/func/`；设计模板见 [test-case-template.md](../../../../../spec/test-case-template.md)

### 1.1 标准依据

| 标准 / RFC | 条款 | 本用例验证的要求 |
| --- | --- | --- |
| RFC 2328 | Hello、邻居状态机、LSA、SPF | VRF 内 OSPF 邻居与路由计算 |
| RFC 5286 | 1、2、3 | LFA 无环不等式、链路保护与快速切换 |
| RFC 5880 | 4、6 | BFD 会话建立与快速故障检测 |
| RFC 5881 | 3 | OSPF 点对点接口上的单跳 IPv4 BFD |

### 1.2 能力前提

| 项 | 要求 | 说明 |
| --- | --- | --- |
| 设备能力 / 版本 | 支持 `ip vrf`、`router ospf <id> vrf <name>`、OSPF LFA 和 OSPF BFD | 以 CLI 是否接受命令为准 |
| 端口形态 | 每台 DUT 至少 2 个三层接口 | 接口需支持 `no switchport`；A 需 3 个三层接口 |
| 拓扑后端 | 能建立四设备环及测试仪接入链路 | 邻居无法 Full 时标记 `Blocked` |
| 测试仪 | 支持 burst 发送与抓包计数 | burst 内按帧速率发送，burst 间按时间间隔 |
| 软件版本 | 接受本用例命令 | 不支持时标记 `Blocked` |

## 2. 组网与拓扑

```text
                          +--------+                   +--------+
  StreamPort.A <=> PortB--|  DUTA  |--PortA <=> PortA--|  DUTB  |
                          +---+----+                   +---+----+
                              |                            |
                            PortD                        PortB
                              |                            |
                            PortD                        PortB
                              |                            |
                          +---+----+                   +---+----+
                          |  DUTD  |--PortC <=> PortC--|  DUTC  |
                          +--------+                   +---+----+
                                                           |
                                                          PortA
                                                           |
                                                      StreamPort.B
```

拓扑名称 / 来源：`four_devices_topo_links_type_6`（内置拓扑）。

四台 DUT 均创建 `vpn1`，A~D 的 OSPF 接口、Loopback 与测试仪接入口全部绑定 `vpn1`，OSPF 使用 `router ospf 100 vrf vpn1`。

| 链路 | 网段 | 端点地址 | 开销 |
| --- | --- | --- | --- |
| 逻辑端口 A ↔ DUTA PortB | 198.51.100.0/24 | A 侧 198.51.100.1，测试仪 198.51.100.2 | 1 |
| A-B | 10.0.12.0/24 | A=10.0.12.1，B=10.0.12.2 | 1 / 1 |
| B-C | 10.0.23.0/24 | B=10.0.23.1，C=10.0.23.2 | 1 / 1 |
| C-D | 10.0.34.0/24 | C=10.0.34.1，D=10.0.34.2 | 1 / 1 |
| D-A | 10.0.41.0/24 | D=10.0.41.1，A=10.0.41.2 | 10 / 10 |
| DUTC PortA ↔ 逻辑端口 B | 203.0.113.0/24 | C 侧 203.0.113.1，测试仪 203.0.113.2 | 1 |
| Loopback0 | 主机路由 | A=1.1.1.1/32，B=2.2.2.2/32，C=3.3.3.3/32，D=4.4.4.4/32 | 1 |

A 到 203.0.113.0/24 的主路径为 A-B-C，LFA 备份为 A-D-C：

- 主路径开销：`A-B` 1 + `B-C` 1 + C 侧网段 1 = 3。
- 备份路径开销：`A-D` 10 + `D-C` 1 + C 侧网段 1 = 12。
- D 到该前缀的最短路径为 D-C，`D(D,prefix)=2`，`D(D,A)=10`，`D(A,prefix)=3`，`2 < 13` 成立，D 可作为 LFA。
- A-D 开销设为 10，使 A 到 C 的主路径唯一，避免主路径形成 ECMP。

## 3. 预置条件

### 3.1 协议基线参数

| 参数 | 取值 | 说明 |
| --- | --- | --- |
| VRF | `vpn1` | 四台 DUT 均创建，业务接口与 Loopback 全部绑定 |
| OSPF 进程 | 100（`router ospf 100 vrf vpn1`） | 进程绑定 `vpn1` |
| Area | 0 | 单区域 |
| Network Type | point-to-point | 避免广播网络 DR/BDR 影响切换时间 |
| Hello / Dead | 10s / 40s | 设备默认值 |
| OSPF BFD | `ip ospf bfd` | 在 VRF 内的 OSPF 点对点接口使能 BFD 与 OSPF 联动 |
| BFD 检测 | `bfd interval mintx 3 minrx 3 multiplier 3` | 收发包间隔 3ms，检测倍数 3，故障检测约 9ms |
| LFA | `fast-reroute per-prefix enable` | 在 VRF 的 OSPF 进程中使能 |
| 静态 ARP | `arp vrf vpn1 203.0.113.2 0002.0002.0002` | 将 VRF 内流量送到测试仪 |

### 3.2 初始状态

- 接口处于默认二层状态；VRF、OSPF 进程、Loopback、L3 地址、接口开销、静态 ARP 和 LFA 配置为空。
- 拓扑后端已建立并启用四设备环及两个测试仪接入链路。
- 现场保留：默认清理。

### 3.3 流量参数

| 参数 | 取值 | 说明 |
| --- | --- | --- |
| 发送端口 | 逻辑端口 A | 接入 DUTA PortB（vpn1） |
| 接收端口 | 逻辑端口 B | 从 DUTC PortA（vpn1）收包 |
| 报文 | IPv4/UDP，198.51.100.2 → 203.0.113.2，UDP 1234 → 5678 | 目的地址属于 VRF 内 LFA 受保护前缀 |
| 包间隔 | 1ms | 每个 burst 1 帧，burst 间隔 1ms |
| 发送数量 | 5000 个（5000 个 burst × 1 帧） | 发送时长约 6~8s（含测试仪开销） |
| 发送模式 | Burst，每 burst 1 个包，burst 间隔 1ms | burst 内按 5000 帧/秒发送，burst 间 gap 1ms，等效约 1000 帧/秒 |
| 丢包判据 | 接收数 > 4950 | 发送 5000，丢包少于 50 个 |

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
ip vrf vpn1
exit
interface <PortA>
no switchport
no shutdown
ip vrf forwarding vpn1
ip address 10.0.12.1/24
ip ospf network point-to-point
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface <PortB>
no switchport
no shutdown
ip vrf forwarding vpn1
ip address 198.51.100.1/24
exit
interface <PortD>
no switchport
no shutdown
ip vrf forwarding vpn1
ip address 10.0.41.2/24
ip ospf network point-to-point
ip ospf cost 10
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface loopback0
ip vrf forwarding vpn1
ip address 1.1.1.1/32
no shutdown
exit
router ospf 100 vrf vpn1
router-id 1.1.1.1
network 10.0.12.0/24 area 0
network 10.0.41.0/24 area 0
network 1.1.1.1/32 area 0
fast-reroute per-prefix enable
exit
end
```

DUTB：

```text
configure terminal
ip vrf vpn1
exit
interface <PortA>
no switchport
no shutdown
ip vrf forwarding vpn1
ip address 10.0.12.2/24
ip ospf network point-to-point
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface <PortB>
no switchport
no shutdown
ip vrf forwarding vpn1
ip address 10.0.23.1/24
ip ospf network point-to-point
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface loopback0
ip vrf forwarding vpn1
ip address 2.2.2.2/32
no shutdown
exit
router ospf 100 vrf vpn1
router-id 2.2.2.2
network 10.0.12.0/24 area 0
network 10.0.23.0/24 area 0
network 2.2.2.2/32 area 0
fast-reroute per-prefix enable
exit
end
```

DUTC：

```text
configure terminal
ip vrf vpn1
exit
interface <PortA>
no switchport
no shutdown
ip vrf forwarding vpn1
ip address 203.0.113.1/24
exit
interface <PortB>
no switchport
no shutdown
ip vrf forwarding vpn1
ip address 10.0.23.2/24
ip ospf network point-to-point
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface <PortC>
no switchport
no shutdown
ip vrf forwarding vpn1
ip address 10.0.34.1/24
ip ospf network point-to-point
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface loopback0
ip vrf forwarding vpn1
ip address 3.3.3.3/32
no shutdown
exit
arp vrf vpn1 203.0.113.2 0002.0002.0002
router ospf 100 vrf vpn1
router-id 3.3.3.3
network 10.0.23.0/24 area 0
network 10.0.34.0/24 area 0
network 203.0.113.0/24 area 0
network 3.3.3.3/32 area 0
fast-reroute per-prefix enable
exit
end
```

DUTD：

```text
configure terminal
ip vrf vpn1
exit
interface <PortC>
no switchport
no shutdown
ip vrf forwarding vpn1
ip address 10.0.34.2/24
ip ospf network point-to-point
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface <PortD>
no switchport
no shutdown
ip vrf forwarding vpn1
ip address 10.0.41.1/24
ip ospf network point-to-point
ip ospf cost 10
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface loopback0
ip vrf forwarding vpn1
ip address 4.4.4.4/32
no shutdown
exit
router ospf 100 vrf vpn1
router-id 4.4.4.4
network 10.0.34.0/24 area 0
network 10.0.41.0/24 area 0
network 4.4.4.4/32 area 0
fast-reroute per-prefix enable
exit
end
```

### 4.2 基线检查与执行顺序

| 顺序 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 1 | VRF 进程基线 | `show ip ospf 100` | 四台设备均显示 `Process bound to VRF vpn1` |
| 2 | 邻居基线检查 | `show ip ospf neighbor` | 四台设备邻居均为 `Full` |
| 3 | BFD 会话基线 | `show bfd session detail` | 四台设备各两条 OSPF BFD 会话均为 `Session State : Up`，且 `vrf : vpn1` |
| 4 | 主路径基线 | `show ip route vrf vpn1 203.0.113.2` | 下一跳为 `10.0.12.2` |
| 5 | LFA 保护基线 | `show ip ospf 100 fast-reroute per-prefix` | 目标前缀 `203.0.113.0/24` 出现在明细表，且备份下一跳为 `10.0.41.1` |
| 6 | 启动流量发送与抓包 | 见 4.3 | 发送 5000 个报文，接收端开始计数 |
| 7 | 注入 A-B 主链路故障 | 见 4.3 | 流量切换到 A-D-C，丢包少于 50 个 |
| 8 | 恢复 A-B 主链路 | 见 4.4 | VRF 内路由回切到 `10.0.12.2` |

### 4.3 触发与流量发送

1. 在逻辑端口 B 启动抓包。
2. 逻辑端口 A 以 1ms 间隔发送 5000 个 IPv4 报文，发送不等待完成。
3. 发送开始约 4s 后，在 DUTB 上关闭 `<PortA>`（A-B 主链路的远端），模拟主路径故障。DUTA 侧接口保持 Up，只能通过 VRF 内 BFD（3ms × 3）快速检测邻居中断，再触发 LFA 切换到 A-D-C。
4. 等待剩余报文发送完成，停止发送并停止抓包。
5. 统计逻辑端口 B 收到的匹配报文数。

| 触发 / 观测项 | 操作或方法 | 预期 |
| --- | --- | --- |
| A-B 主链路故障 | DUTB `<PortA>` 执行 `shutdown` | BFD 检测邻居中断，VRF 内 LFA 切换生效 |
| 发送报文数 | 逻辑端口 A 发送统计 | 5000 个 |
| 接收匹配报文数 | 逻辑端口 B 抓包统计 | 大于 4950 个 |
| 丢包数 | `5000 - 接收数` | 小于 50 个 |
| 切换中断时间 | 按 1 包/ms 折算 | 小于 50ms |
| 切换后路由 | `show ip route vrf vpn1 203.0.113.2` | 下一跳为 `10.0.41.1`（A-D-C） |

### 4.4 恢复

DUTB：

```text
configure terminal
interface <PortA>
no shutdown
end
```

| 恢复动作 | 命令 | 预期 |
| --- | --- | --- |
| A-B 主链路恢复 | DUTB `<PortA>` 执行 `no shutdown` | `show ip route vrf vpn1 203.0.113.2` 下一跳回到 `10.0.12.2`，LFA 备份重新可用 |

### 4.5 观测面

| 观测面 | 命令 / 方法 | 判定 |
| --- | --- | --- |
| VRF 绑定面 | `show ip ospf 100` | 四台设备均显示 `Process bound to VRF vpn1` |
| 协议状态面 | `show ip ospf neighbor` | 故障前四台设备邻居均为 `Full` |
| BFD 会话面 | `show bfd session detail` | 故障前各条 OSPF BFD 会话为 `Session State : Up`，`vrf : vpn1` |
| LFA 明细面 | `show ip ospf 100 fast-reroute per-prefix` | `203.0.113.0/24` 出现在明细表，备份下一跳为 `10.0.41.1` |
| 表项面 | `show ip route vrf vpn1 203.0.113.2` | 故障前 `10.0.12.2`；故障后 `10.0.41.1`；恢复后 `10.0.12.2` |
| 转发面 | 逻辑端口 B 抓包统计 | 发送 5000 个，接收匹配大于 4950 个，丢包小于 50 个 |
| 恢复 / 资源面 | 恢复后再次查询 VRF 路由与 LFA | 主路径回到 `10.0.12.2`，备份下一跳仍为 `10.0.41.1` |

### 4.6 判定标准

- 4.2 步骤 1 至 5 全部满足：四台设备 OSPF 进程绑定 `vpn1`，邻居 `Full`，BFD 会话 `Up`，VRF 主路径下一跳为 `10.0.12.2`，`203.0.113.0/24` 的备份下一跳为 `10.0.41.1`。
- 4.3 流量发送满足：发送 5000 个，接收匹配大于 4950 个，丢包小于 50 个，折算切换中断时间小于 50ms；切换后 VRF 内 `203.0.113.2` 下一跳为 `10.0.41.1`。
- 4.4 恢复后 VRF 内 `203.0.113.2` 下一跳回到 `10.0.12.2`，LFA 备份重新可用。
- 上述条件全部满足且第 5 章清理成功：结论为 `Pass`。
- 上述条件任一不满足：结论为 `Fail`。
- 设备不支持 VRF、`router ospf <id> vrf <name>`、LFA 或 OSPF BFD，拓扑后端无法建立四设备环，或测试仪无法稳定达到约 1000 包/秒：结论为 `Blocked`，记录缺失项与现场。

## 5. 清理与恢复

DUTA/DUTB/DUTC/DUTD 按各自接口、开销、静态 ARP、Loopback 和 VRF 对称执行，以 DUTA 为例：

```text
configure terminal
no router ospf 100
interface <PortA>
no shutdown
no ip ospf bfd
no bfd interval
no ip ospf network
no ip address
no ip vrf forwarding
switchport
exit
interface <PortB>
no shutdown
no ip address
no ip vrf forwarding
switchport
exit
interface <PortD>
no shutdown
no ip ospf cost
no ip ospf bfd
no bfd interval
no ip ospf network
no ip address
no ip vrf forwarding
switchport
exit
interface loopback0
no ip address
no ip vrf forwarding
no shutdown
exit
no interface loopback0
no ip vrf vpn1
end
```

DUTC 还需要执行 `no arp vrf vpn1 203.0.113.2`，并在删除 VRF 之前完成。

清理后检查：

```text
show running-config | include router ospf
show running-config | include fast-reroute
show running-config | include ip ospf cost
show running-config | include ip ospf bfd
show running-config | include bfd interval
show ip vrf
show ip ospf processes-count
```

## 6. 备注 / 标准裁剪

| # | 项 | 说明 |
| --- | --- | --- |
| 1 | 丢包换算 | 1 包/ms 时，50 个包对应 50ms 中断；判据为丢包数小于 50 |
| 2 | 统计口径 | 以发送总数 5000 减去接收匹配数计算丢包；接收数大于 4950 即通过 |
| 3 | 抓包匹配 | 仅匹配 IPv4/UDP 五元组，不依赖出口 MAC；DUTC 通过 VRF 静态 ARP 将报文送到测试仪 B |
| 4 | VRF 隔离 | 所有 OSPF 接口、Loopback 与测试仪接入口均绑定 `vpn1`；LFA 明细使用 `show ip ospf 100 fast-reroute per-prefix` 查询 VRF 进程 |
| 5 | 故障注入点 | 在 DUTB 的 `<PortA>` 执行 `shutdown`，DUTA 侧接口保持 Up，确保切换依赖 BFD 检测而非本地接口 down 事件 |
| 6 | 版本差异 | 测试仪无法稳定达到约 1000 包/秒时标记 `Blocked`，不将测试仪能力缺失判为功能失败 |

## 7. 执行与结果记录

| 项 | 内容 |
| --- | --- |
| 执行时间 / 执行人 | |
| 结论 | `Pass` / `Fail` / `Blocked` |
| 实际观测 | |
| 证据 | |
| 关联缺陷 / 需求 | |

逐条结果（与用例编号一一对应）：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0240` | | | |
