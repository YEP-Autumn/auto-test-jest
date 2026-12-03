# 并行链路主链路恢复后 LFA 回切主路径，1 包/ms 流量丢包少于 50 个

> 本文依据 `docs/spec/test-case-template.md` 编写；文档中的子用例与用例编号一一对应。
> 自动化实现：`0300-IP_ROUTE-OSPF_LFA.test.ts`（可选，手工执行时省略）

## 1. 基本信息

- 用例编号：`0300`
- 用例标题：并行链路主链路恢复后 LFA 回切主路径，1 包/ms 流量丢包少于 50 个
- 所属特性 / 分组：`05-IP_ROUTE` / `OSPF配置` / `OSPF LFA`
- 级别 / 类型：P1 / 性能
- 执行方式：自动化工具 + 测试仪
- 预估耗时：约 3 分钟
- 关联：`test/feature/05-IP_ROUTE/03-ospf/02-ospf_lfa/`；设计模板见 [test-case-template.md](../../../../../spec/test-case-template.md)

### 1.1 标准依据

| 标准 / RFC | 条款 | 本用例验证的要求 |
| --- | --- | --- |
| RFC 2328 | Hello、邻居状态机、LSA、SPF | OSPF 邻居重建与路由回切 |
| RFC 5286 | 1、2、3 | LFA 无环条件、链路保护与回切 |
| RFC 6571 | LFA 适用性 | 并行链路场景的回切行为 |

### 1.2 能力前提

| 项 | 要求 | 说明 |
| --- | --- | --- |
| 设备能力 / 版本 | 按实际执行环境填写 | 以 CLI 是否接受命令为准 |
| 端口形态 | 每台 DUT 至少 3 个三层接口 | 两个 OSPF 接口 + 一个测试仪接入接口 |
| 拓扑后端 | 能建立两设备双链路及两个测试仪接入链路 | 邻居无法 `Full` 时标记 `Blocked` |
| 测试仪 | 支持 burst 发送与抓包计数 | burst 内按帧速率发送，burst 间按时间间隔 |
| 软件版本 | 接受本用例命令 | 不支持时标记 `Blocked` |

## 2. 组网与拓扑

```text
                         +--------+                   +--------+
                         |        |--PortA <=> PortA--|        |
 StreamPort.A <=> PortD--|  DUTA  |                   |  DUTB  |--PortD <=> StreamPort.B
                         |        |--PortC <=> PortC--|        |
                         +--------+                   +--------+
```

拓扑名称 / 来源：`two_devices_topo_links_type_1`（内置拓扑）。

| 链路 | 网段 | 端点地址 | 开销 |
| --- | --- | --- | --- |
| 逻辑端口 A ↔ DUTA PortD | 198.51.100.0/24 | A 侧 198.51.100.1，测试仪 198.51.100.2 | 1 |
| A-B 主链路 | 10.0.12.0/24 | A=10.0.12.1，B=10.0.12.2 | 1 / 1 |
| A-B 备链路 | 10.0.21.0/24 | A=10.0.21.1，B=10.0.21.2 | 10 / 10 |
| DUTB PortD ↔ 逻辑端口 B | 203.0.113.0/24 | B 侧 203.0.113.1，测试仪 203.0.113.2 | 1 |
| Loopback0 | 主机路由 | A=1.1.1.1/32，B=2.2.2.2/32 | 1 |

A 到 `203.0.113.0/24` 的主路径经 A-B 主链路，LFA 备份下一跳为同一邻居 B 的备链路：

- 主路径开销：`A-B` 1 + B 侧网段 1 = 2。
- 备份路径开销：`A-B` 10 + B 侧网段 1 = 11。
- B 到该前缀为直连，`D(B,prefix)=1`；`D(B,A)=1`，`D(A,prefix)=2`，`1 < 3` 成立，B 通过备链路可作为 LFA。
- 主备链路指向同一邻居 B，区别在出接口和下一跳地址。

## 3. 预置条件

### 3.1 协议基线参数

| 参数 | 取值 | 说明 |
| --- | --- | --- |
| OSPF 进程 | 0（`router ospf`） | 同一 VRF 仅支持一个进程 |
| Area | 0 | 单区域 |
| Network Type | point-to-point | 避免广播网络 DR/BDR 影响切换时间 |
| Hello / Dead | 10s / 40s | 设备默认值 |
| LFA | `fast-reroute per-prefix enable` | 在初始 OSPF 配置中使能 |
| OSPF BFD | `ip ospf bfd` | 两条 OSPF 点对点接口使能 BFD |
| BFD 检测 | `bfd interval mintx 3 minrx 3 multiplier 3` | 故障检测约 9ms |

### 3.2 初始状态

- 接口处于默认二层状态；OSPF 进程、Loopback、L3 地址、接口开销、静态 ARP 和 LFA 配置为空。
- 拓扑后端已建立两设备双链路及两个测试仪接入链路。
- 现场保留：默认清理。

### 3.3 流量参数

| 参数 | 取值 | 说明 |
| --- | --- | --- |
| 发送端口 | 逻辑端口 A | 接入 DUTA PortD |
| 接收端口 | 逻辑端口 B | 从 DUTB PortD 收包 |
| 报文 | IPv4/UDP，198.51.100.2 → 203.0.113.2，UDP 1234 → 5678 | 目的地址属于 LFA 受保护前缀 |
| 包间隔 | 1ms | 每个 burst 1 帧，burst 间隔 1ms |
| 发送数量 | 40000 个 | 约 40s，覆盖 OSPF 邻接重建和路由回切 |
| 发送模式 | Burst，每 burst 1 个包 | 等效约 1000 帧/秒 |
| 丢包判据 | 接收数 > 39950 | 回切丢包少于 50 个，折算小于 50ms |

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
interface <PortC>
no switchport
no shutdown
ip address 10.0.21.1/24
ip ospf network point-to-point
ip ospf cost 10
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
network 10.0.12.0/24 area 0
network 10.0.21.0/24 area 0
network 1.1.1.1/32 area 0
fast-reroute per-prefix enable
exit
end
```

DUTB：

```text
configure terminal
interface <PortA>
no switchport
no shutdown
ip address 10.0.12.2/24
ip ospf network point-to-point
ip ospf cost 1
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface <PortC>
no switchport
no shutdown
ip address 10.0.21.2/24
ip ospf network point-to-point
ip ospf cost 10
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface <PortD>
no switchport
no shutdown
ip address 203.0.113.1/24
exit
interface loopback0
ip address 2.2.2.2/32
no shutdown
exit
arp 203.0.113.2 0002.0002.0002
router ospf
network 10.0.12.0/24 area 0
network 10.0.21.0/24 area 0
network 203.0.113.0/24 area 0
network 2.2.2.2/32 area 0
fast-reroute per-prefix enable
exit
end
```

### 4.2 基线检查与执行顺序

| 顺序 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 1 | 邻居基线 | `show ip ospf neighbor` | 两台设备邻居均为 `Full` |
| 2 | 主路径基线 | `show ip route 203.0.113.2` | 下一跳为 `10.0.12.2` |
| 3 | LFA 保护基线 | `show ip ospf fast-reroute per-prefix` | `203.0.113.0/24` 备份下一跳为 `10.0.21.2` |
| 4 | 连通性基线 | `ping 2.2.2.2` | `0% packet loss` |
| 5 | 预注入故障 | DUTA `<PortA>` 执行 `shutdown` | 路由切到 `10.0.21.2`，`ping 2.2.2.2` 为 `0%` |
| 6 | 恢复主链路 | DUTA `<PortA>` 执行 `no shutdown`，等待 10s | 邻接重建、路由回切 |
| 7 | 启动流量与抓包 | 见 4.3 | 发送 40000 个报文，覆盖回切时刻 |
| 8 | 参数校验与收尾 | 见 4.3 | 回切丢包少于 50 个 |

### 4.3 触发与流量发送

1. 先在 DUTA 上关闭 `<PortA>`，制造 A-B 主链路故障，确认流量稳定走备链路。
2. 在 DUTA 上恢复 `<PortA>`，执行 `no shutdown`，等待 10s 让拓扑基本稳定；开始打流前用一次性检查确认路由仍在备份路径。
3. 在逻辑端口 B 启动抓包。
4. 逻辑端口 A 以 1ms 间隔发送 40000 个 IPv4 报文，发送不等待完成。
5. 打流同时校验邻居、主路由、LFA 备份和连通性，每项超时不超过 45s。
6. 等待剩余报文发送完成（30s 收尾 + 5s 余量），停止发送和抓包，统计接收匹配数。

| 触发 / 观测项 | 操作或方法 | 预期 |
| --- | --- | --- |
| 主链路恢复 | DUTA `<PortA>` 执行 `no shutdown` | 邻接重建，路由回切主路径 |
| 发送报文数 | 逻辑端口 A 发送统计 | 40000 个 |
| 接收匹配报文数 | 逻辑端口 B 抓包统计 | 大于 39950 个 |
| 回切丢包数 | `40000 - 接收数` | 小于 50 个 |
| 回切中断时间 | 按 1 包/ms 折算 | 小于 50ms |
| 回切后路由 | `show ip route 203.0.113.2` | 下一跳为 `10.0.12.2` |
| 回切后 LFA | `show ip ospf fast-reroute per-prefix` | 备份下一跳恢复为 `10.0.21.2` |

### 4.4 恢复

```text
configure terminal
interface <PortA>
no shutdown
end
```

| 恢复动作 | 命令 | 预期 |
| --- | --- | --- |
| A-B 主链路恢复 | DUTA `<PortA>` 执行 `no shutdown` | 路由回切 `10.0.12.2`，`ping 2.2.2.2` 为 `0% packet loss` |

### 4.5 观测面

| 观测面 | 命令 / 方法 | 判定 |
| --- | --- | --- |
| 协议状态面 | `show ip ospf neighbor` | 故障前 `Full`；故障后 A-B 邻居中断；恢复后重新 `Full` |
| BFD 会话面 | `show bfd session detail` | 故障前两条 OSPF BFD 会话均为 `Up` |
| LFA 明细面 | `show ip ospf fast-reroute per-prefix` | 故障后备份下一跳为 `10.0.21.2`，恢复后回到基线 |
| 表项面 | `show ip route 203.0.113.2` | 故障后 `10.0.21.2`；恢复后 `10.0.12.2` |
| 转发面 | 逻辑端口 B 抓包统计、`ping 2.2.2.2` | 接收匹配数大于 39950；ping 丢包率为 0% |
| 恢复 / 资源面 | 恢复后路由与 LFA 明细 | 主路径和 LFA 备份均恢复 |

### 4.6 判定标准

- 4.2 步骤 1 至 4 全部满足：邻居 `Full`，主路径下一跳为 `10.0.12.2`，备份下一跳为 `10.0.21.2`，`ping 2.2.2.2` 丢包率为 0%。
- 4.2 步骤 5 满足：关闭 `<PortA>` 后，`203.0.113.2` 下一跳为 `10.0.21.2`，`ping 2.2.2.2` 丢包率为 0%。
- 4.3 满足：发送 40000 个，接收匹配大于 39950 个，回切丢包小于 50 个；回切后下一跳为 `10.0.12.2`，`ping 2.2.2.2` 丢包率为 0%。
- 4.4 满足：LFA 备份明细恢复为 `10.0.21.2`。
- 上述条件全部满足且第 5 章清理成功：结论为 `Pass`。
- 上述条件任一不满足：结论为 `Fail`。
- 设备不支持 LFA 或 OSPF BFD、拓扑无法建立，或测试仪无法达到 1000 包/秒：结论为 `Blocked`。

## 5. 清理与恢复

DUTA：

```text
configure terminal
no router ospf
interface <PortA>
no shutdown
no ip ospf bfd
no bfd interval
no ip ospf cost
no ip ospf network
no ip address
switchport
exit
interface <PortC>
no shutdown
no ip ospf bfd
no bfd interval
no ip ospf cost
no ip ospf network
no ip address
switchport
exit
interface <PortD>
no shutdown
no ip address
switchport
exit
no interface loopback0
end
```

DUTB 按相同接口和 Loopback 对称执行，并删除静态 ARP：

```text
configure terminal
no router ospf
interface <PortA>
no shutdown
no ip ospf bfd
no bfd interval
no ip ospf cost
no ip ospf network
no ip address
switchport
exit
interface <PortC>
no shutdown
no ip ospf bfd
no bfd interval
no ip ospf cost
no ip ospf network
no ip address
switchport
exit
interface <PortD>
no shutdown
no ip address
switchport
exit
no arp 203.0.113.2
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
```

## 6. 备注 / 标准裁剪

| # | 项 | 说明 |
| --- | --- | --- |
| 1 | 与 0060 的差异 | 0060 测量故障倒换；本用例在故障已稳定后恢复主链路，专门测量回切窗口丢包 |
| 2 | 发送窗口 | 默认 OSPF Hello 10s，邻接重建和 SPF 回切可能需要数十秒；发送 40000 个报文覆盖该窗口 |
| 3 | 丢包换算 | 1 包/ms 时，50 个包对应 50ms；判据为丢包数小于 50 |
| 4 | 统计口径 | 以发送总数 40000 减去接收匹配数计算回切丢包 |
| 5 | 抓包匹配 | 仅匹配 IPv4/UDP 五元组，不依赖出口 MAC；DUTB 通过静态 ARP 将报文送到测试仪 B |

## 7. 执行与结果记录

| 项 | 内容 |
| --- | --- |
| 执行时间 / 执行人 | 2026-12-03 / 自动化执行 |
| 结论 | `Pass` |
| 实际观测 | 发送 40000 包，接收 40000 包，回切丢包 0（0ms）；打流前确认路由仍在备份 `10.0.21.2`，流内回切到 `10.0.12.2` |
| 证据 | `/tmp/opencode/ospf_lfa_switchback_40s.log` |
| 关联缺陷 / 需求 | 无 |

逐条结果（与用例编号一一对应）：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0300` | `Pass` | 40000 包接收 40000，回切丢包 0（0ms） | `/tmp/opencode/ospf_lfa_switchback_40s.log` |
