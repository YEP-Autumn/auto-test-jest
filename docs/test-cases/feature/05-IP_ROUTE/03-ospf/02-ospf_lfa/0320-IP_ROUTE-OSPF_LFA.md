# 节点保护 LFA 在主下一跳节点恢复后回切主路径，1 包/ms 流量丢包少于 50 个

> 本文依据 `docs/spec/test-case-template.md` 编写；文档中的子用例与用例编号一一对应。
> 自动化实现：`0320-IP_ROUTE-OSPF_LFA.test.ts`（可选，手工执行时省略）
>
> **当前结论**：节点整体恢复后，A 在主用路径 A-B-C 就绪后回切；实测 1 包/ms 发送 40000 包、接收 40000 包，回切丢包 0（0ms）。之前一次失败是拓扑后端异常导致链路故障，叠加等待条件正则错误，不是设备提前回切。

## 1. 基本信息

- 用例编号：`0320`
- 用例标题：节点保护 LFA 在主下一跳节点恢复后回切主路径，1 包/ms 流量丢包少于 50 个
- 所属特性 / 分组：`05-IP_ROUTE` / `OSPF配置` / `OSPF LFA`
- 级别 / 类型：P1 / 性能
- 执行方式：自动化工具 + 测试仪
- 预估耗时：约 6 分钟
- 关联：`test/feature/05-IP_ROUTE/03-ospf/02-ospf_lfa/`；设计模板见 [test-case-template.md](../../../../../spec/test-case-template.md)

### 1.1 标准依据

| 标准 / RFC | 条款 | 本用例验证的要求 |
| --- | --- | --- |
| RFC 2328 | Hello、邻居状态机、LSA、SPF | OSPF 邻居重建与主路径回切 |
| RFC 5286 | 1、2、3 | LFA 无环不等式、节点保护与回切 |
| RFC 5880 | 4、6 | BFD 会话建立与快速故障检测 |
| RFC 5881 | 3 | OSPF 点对点接口上的单跳 IPv4 BFD |
| RFC 6571 | 3 | 绕开主下一跳节点的 LFA 覆盖 |

### 1.2 能力前提

| 项 | 要求 | 说明 |
| --- | --- | --- |
| 设备能力 / 版本 | 按实际执行环境填写 | 以 CLI 是否接受命令为准 |
| 端口形态 | 5 台 DUT，A~E | DUTA 需要 4 个三层接口，DUTB/DUTC 各 3 个，DUTD/DUTE 各 2 个 |
| 拓扑后端 | 能建立 `five_devices_topo_links_type_4` | 邻居无法 `Full` 时标记 `Blocked` |
| 测试仪 | 支持 burst 发送与抓包计数 | 至少两个逻辑端口；按 IPv4 五元组匹配 |
| BFD | 支持 `ip ospf bfd` 和 `bfd interval` | 所有 OSPF 三层接口启用单跳 BFD，检测约 9ms |
| 软件版本 | `show ip ospf fast-reroute per-prefix` 输出 `Type` 列 | 无 `Type` 列时标记 `Blocked` |
| 软件版本 | `show ip route` 输出 `repair path` | 无该回显时标记 `Blocked` |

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

拓扑名称 / 来源：`five_devices_topo_links_type_4`（内置拓扑）。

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

目的前缀 `3.3.3.3/32` 的主路径为 A-B-C，主下一跳为 B。D-B 开销 30 使 D 不满足无环不等式，A 上唯一可用的 LFA 是绕开 B 的 E（`10.0.15.2`），保护类型为 `link+node`。

## 3. 预置条件

### 3.1 协议基线参数

| 参数 | 取值 | 说明 |
| --- | --- | --- |
| OSPF 进程 | 0（`router ospf`） | 同一 VRF 仅支持一个进程 |
| Area | 0 | 全部链路和 Loopback 均在 Area 0 |
| Network Type | point-to-point | 全部互联接口 |
| Router ID | A=1.1.1.1 ～ E=5.5.5.5 | 与 Loopback0 一致 |
| Hello / Dead | 10s / 40s | 设备默认值 |
| LFA | `fast-reroute per-prefix enable` | A~E 全部使能 |
| BFD | `ip ospf bfd` | 所有 OSPF 三层接口使能 |
| BFD 检测 | `bfd interval mintx 3 minrx 3 multiplier 3` | 收发包间隔 3ms，检测倍数 3 |

### 3.2 初始状态

- 接口处于默认二层状态；OSPF 进程、Loopback、L3 地址、接口开销、静态 ARP 和 LFA 配置为空。
- 组网环境已按第 2 章建立，5 台 DUT 的 OSPF 邻居可达。
- DUTC 配置静态 ARP `203.0.113.2 -> 0002.0002.0002`，用于把流量送到测试仪。
- 现场保留：默认清理。

### 3.3 流量参数

| 参数 | 取值 | 说明 |
| --- | --- | --- |
| 发送端口 | 逻辑端口 A | 接入 DUTA PortD，源地址 198.51.100.2 |
| 接收端口 | 逻辑端口 B | 从 DUTC PortC 收包，目的地址 203.0.113.2 |
| 报文 | IPv4/UDP，198.51.100.2 → 203.0.113.2，UDP 1234 → 5678 | 目的地址属于受保护前缀 `203.0.113.0/24` |
| 发送模式 | Burst，每 burst 1 帧，burst 间隔 1ms | 等效 1 包/ms |
| 发送数量 | 40000 个 | 约 40s，覆盖节点恢复和邻接重建窗口 |
| 接收判定 | 逻辑端口 B 抓包，按 IPv4 五元组匹配 | 接收数 > 39950，即回切丢包少于 50 个 |
| 控制报文处理 | DUTC 静态 ARP；抓包按 IPv4 五元组过滤 | 避免 OSPF、ARP 报文被计入 |

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
interface <PortA>
no switchport
no shutdown
ip address 10.0.12.1/24
ip ospf network point-to-point
ip ospf cost 1
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface <PortB>
no switchport
no shutdown
ip address 10.0.14.1/24
ip ospf network point-to-point
ip ospf cost 10
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface <PortC>
no switchport
no shutdown
ip address 10.0.15.1/24
ip ospf network point-to-point
ip ospf cost 5
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface <PortD>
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

### 4.2 基线检查与执行顺序

| 顺序 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 1 | 邻居状态 | `show ip ospf neighbor` | 5 台设备邻居均为 `Full` |
| 2 | BFD 会话 | `show bfd session detail` | 各接口 BFD 会话均为 `Up` |
| 3 | 主路径 | `show ip route 3.3.3.3` | 主下一跳为 `10.0.12.2`，`repair path` 为 `10.0.15.2` |
| 4 | LFA 明细 | `show ip ospf fast-reroute per-prefix` | `3.3.3.3/32` 为 `link+node`，备份下一跳为 `10.0.15.2` |
| 5 | 连通性 | `ping 3.3.3.3` | `0% packet loss` |
| 6 | 预注入节点故障 | DUTB 的 PortA/PortB/PortC 执行 `shutdown` | 路由切到 `10.0.15.2`，`ping 3.3.3.3` 为 `0%` |
| 7 | 恢复 B 节点（整体恢复） | 同时 `no shutdown` PortA/PortB/PortC，等待 10s | 邻接重建、主路径回切 |
| 8 | 启动流量与抓包 | 见 4.3 | 发送 40000 个报文，覆盖回切时刻 |
| 9 | 参数校验与收尾 | 见 4.3 | 回切丢包少于 50 个 |

### 4.3 触发与流量发送

1. 先在 DUTB 上关闭 PortA/PortB/PortC，模拟主下一跳节点整体下线，确认 A 的路由切到 E（`10.0.15.2`）。
2. 同时恢复 DUTB 的 PortA/PortB/PortC，执行 `no shutdown`，等待 10s 让拓扑基本稳定；开始打流前用一次性检查确认路由仍在备份路径。
3. 在逻辑端口 B 启动抓包。
4. 逻辑端口 A 以 1ms 间隔发送 40000 个 IPv4 报文，发送不等待完成。
5. 打流同时校验邻居、主路由、LFA、repair path 和连通性，每项超时不超过 45s。
6. 观察回切是否发生在主用路径 A-B-C 完全就绪之后；回切期间应无丢包。
7. 等待剩余报文发送完成（30s 收尾 + 5s 余量），停止发送和抓包，统计接收匹配数。

| 观测项 | 预期 |
| --- | --- |
| 发送报文数 | 40000 |
| 接收匹配报文数 | 大于 39950 |
| 回切丢包数 | 小于 50 |
| 回切后邻居 | `10.0.12.2` 为 `Full` |
| 回切后路由 | 下一跳为 `10.0.12.2`，`repair path` 为 `10.0.15.2` |
| 回切后连通性 | `ping 3.3.3.3` 为 `0% packet loss` |

### 4.4 恢复

同时恢复 DUTB 的 PortA/PortB/PortC，执行 `no shutdown`，模拟节点整体恢复。设备应在主用路径 A-B-C 完全就绪后再回切，回切期间不丢包。

| 恢复动作 | 命令 | 预期 |
| --- | --- | --- |
| B 节点恢复 | DUTB PortA/PortB/PortC 执行 `no shutdown` | 邻居 `Full`，主用路径就绪后自动回切 |
| 回切丢包 | 逻辑端口 B 抓包统计 | 小于 50 个（约 50ms） |
| 连通性恢复 | `ping 3.3.3.3` | `0% packet loss` |

### 4.5 观测面

| 观测面 | 命令 / 方法 | 判定 |
| --- | --- | --- |
| 协议状态面 | `show ip ospf neighbor` | 故障前 `Full`；节点下线后邻居消失；恢复后重新 `Full` |
| BFD 会话面 | `show bfd session detail` | 故障前各 OSPF 接口 BFD 会话均为 `Up` |
| LFA 明细面 | `show ip ospf fast-reroute per-prefix` | 基线 `link+node` 备份为 `10.0.15.2`；恢复后回到基线 |
| 表项面 | `show ip route 3.3.3.3`、`show ip route 203.0.113.2` | 故障后 `10.0.15.2`；恢复后 `10.0.12.2` |
| 转发面 | 逻辑端口 B 抓包统计、`ping 3.3.3.3` | 接收匹配数大于 39950；ping 丢包率为 0% |
| 恢复 / 资源面 | 恢复后的邻居、路由与 LFA 明细 | 邻居、主路径和 LFA 均恢复；回切应在主用路径 A-B-C 就绪后发生 |

### 4.6 判定标准

- 4.2 步骤 1 至 5 全部满足：邻居 `Full`，BFD `Up`，主下一跳 `10.0.12.2`，LFA 为 `link+node` 且备份 `10.0.15.2`，`ping 3.3.3.3` 丢包率为 0%。
- 4.2 步骤 6 满足：B 节点下线后，`3.3.3.3/32` 和 `203.0.113.0/24` 下一跳为 `10.0.15.2`，`ping 3.3.3.3` 丢包率为 0%。
- 4.3 满足：发送 40000 个，接收匹配大于 39950 个，回切丢包小于 50 个；回切必须发生在主用路径 A-B-C 完全就绪之后，任意时刻都不应丢包；回切后邻居、主路径和 LFA 明细恢复，`ping 3.3.3.3` 丢包率为 0%。
- 上述条件全部满足且第 5 章清理成功：结论为 `Pass`。
- 上述条件任一不满足：结论为 `Fail`。
- 设备不支持 LFA、OSPF BFD 或 `repair path` 回显，拓扑无法建立：结论为 `Blocked`。

## 5. 清理与恢复

五台设备删除 OSPF 进程、Loopback、接口地址、静态 ARP，并将测试仪接入接口恢复二层状态。清理后检查：

```text
show running-config | include router ospf
show running-config | include fast-reroute
show running-config | include arp 203.0.113.2
show ip ospf processes-count
```

## 6. 备注 / 标准裁剪

| # | 项 | 说明 |
| --- | --- | --- |
| 1 | 与 0044 的差异 | 0044 测量节点下线后的 LFA 快速倒换；本用例在故障已稳定后恢复节点，专门测量回切窗口丢包 |
| 2 | 发送窗口 | 故障后开始打流，发送 40000 个报文覆盖节点恢复和回切窗口 |
| 3 | 回切就绪条件 | 回切必须在 A-B 邻接、B-C 邻接和 B 到 C 的路由均就绪后发生；不得提前回切 |
| 4 | 丢包换算 | 1 包/ms 时，50 个包对应 50ms；判据为丢包数小于 50 |
| 5 | 历史失败说明 | 之前一次失败由拓扑后端异常导致链路故障，叠加等待条件正则错误；修复后 40000 包 0 丢包 |

## 7. 执行与结果记录

| 项 | 内容 |
| --- | --- |
| 执行时间 / 执行人 | 2026-12-03 / 自动化执行 |
| 结论 | `Pass` |
| 实际观测 | 节点整体恢复：发送 40000 包，接收 40000 包，回切丢包 0（0ms）；邻居、主路径和 LFA 明细均恢复 |
| 证据 | `/tmp/opencode/ospf_lfa_switchback_40s.log` |
| 关联缺陷 / 需求 | 之前失败由拓扑后端异常和等待条件正则错误导致，修复后通过 |

逐条结果（与用例编号一一对应）：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0320` | `Pass` | 40000 包接收 40000，回切丢包 0（0ms） | `/tmp/opencode/ospf_lfa_switchback_40s.log` |
