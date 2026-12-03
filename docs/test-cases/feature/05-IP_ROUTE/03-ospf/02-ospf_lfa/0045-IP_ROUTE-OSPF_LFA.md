# link+node LFA 在链路故障和节点故障下 1 包/ms 流量丢包均少于 50 个

> 本文依据 `docs/spec/test-case-template.md` 编写；文档中的子用例与用例编号一一对应。
> 自动化实现：`0045-IP_ROUTE-OSPF_LFA.test.ts`（可选，手工执行时省略）

## 1. 基本信息

- 用例编号：`0045`
- 用例标题：link+node LFA 在链路故障和节点故障下 1 包/ms 流量丢包均少于 50 个
- 所属特性 / 分组：`05-IP_ROUTE` / `OSPF配置` / `OSPF LFA`
- 级别 / 类型：P1 / 性能
- 执行方式：自动化工具 + 测试仪
- 预估耗时：约 8 分钟
- 关联：`test/feature/05-IP_ROUTE/03-ospf/02-ospf_lfa/`；设计模板见 [test-case-template.md](../../../../../spec/test-case-template.md)

### 1.1 标准依据

| 标准 / RFC | 条款 | 本用例验证的要求 |
| --- | --- | --- |
| RFC 2328 | Hello、邻居状态机、LSA、SPF | OSPF 邻居建立与主路径计算 |
| RFC 5286 | 1、2、3 | LFA 无环不等式、链路保护与节点保护 |
| RFC 5880 | 4、6 | BFD 会话建立与快速故障检测 |
| RFC 5881 | 3 | OSPF 点对点接口上的单跳 IPv4 BFD |
| RFC 6571 | 3 | 同时满足链路保护和节点保护的 LFA 覆盖范围 |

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
| D-B | 10.0.24.0/24 | D=10.0.24.1，B=10.0.24.2 | 10 / 10 |
| A-E | 10.0.15.0/24 | A=10.0.15.1，E=10.0.15.2 | 5 / 5 |
| E-C | 10.0.35.0/24 | E=10.0.35.1，C=10.0.35.2 | 5 / 5 |
| DUTC PortC ↔ 逻辑端口 B | 203.0.113.0/24 | C 侧 203.0.113.1，测试仪 203.0.113.2 | — |
| Loopback0 | 主机路由 | A=1.1.1.1/32，B=2.2.2.2/32，C=3.3.3.3/32，D=4.4.4.4/32，E=5.5.5.5/32 | 1 |

目的前缀 `3.3.3.3/32` 的路径与 LFA 条件：

- 主路径 A-B-C，开销 `1 + 1 = 2`，主下一跳为 B。
- D 的候选路径 A-D-B-C，开销 `10 + 10 + 1 = 21`。
  - `D(D,C) = 10 + 1 = 11`，`D(D,A) = 10`，`D(A,C) = 2`，`11 < 10 + 2 = 12` 成立，D 是合法 LFA；
  - 但 D 到 C 的路径经过主下一跳节点 B，只能提供 **link** 保护。
- E 的候选路径 A-E-C，开销 `5 + 5 = 10`。
  - `D(E,C) = 5`，`D(E,A) = 5`，`D(A,C) = 2`，`5 < 5 + 2 = 7` 成立，E 是合法 LFA；
  - E 到 C 的路径为直连 E-C，绕开 B，提供 **link+node** 保护；
  - E 的总开销 10 小于 D 的 21，因此 E 被优先选为备份下一跳。

因此故障前 A 上 `3.3.3.3/32` 的备份为 E（`10.0.15.2`），保护类型为 `link+node`。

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
| BFD 检测 | `bfd interval mintx 3 minrx 3 multiplier 3` | 收发包间隔 3ms，检测倍数 3，故障检测约 9ms |

### 3.2 初始状态

- 接口处于默认二层状态；OSPF 进程、Loopback、L3 地址、接口开销、静态 ARP 和 LFA 配置为空。
- 组网环境已按第 2 章建立并启用对应链路，5 台 DUT 的 OSPF 邻居可达。
- DUTC 配置静态 ARP `203.0.113.2 -> 0002.0002.0002`，用于把流量送到测试仪。
- 现场保留：默认清理。

### 3.3 流量参数

| 参数 | 取值 | 说明 |
| --- | --- | --- |
| 发送端口 | 逻辑端口 A | 接入 DUTA PortD，源地址 198.51.100.2 |
| 接收端口 | 逻辑端口 B | 从 DUTC PortC 收包，目的地址 203.0.113.2 |
| 报文 | IPv4/UDP，198.51.100.2 → 203.0.113.2，UDP 1234 → 5678 | 目的地址属于受保护前缀 `203.0.113.0/24` |
| 发送模式 | Burst，每 burst 1 帧，burst 间隔 1ms | burst 内按 1000 帧/秒发送，等效 1 包/ms |
| 周期 1 数量 | 5000 个 | 链路故障，要求丢包少于 50 个 |
| 周期 2 数量 | 5000 个 | 节点故障，要求丢包少于 50 个 |
| 故障注入点 | 每个周期发流开始后约 4s | 前 4s 为正常转发，后段覆盖故障切换 |
| 接收判定 | 逻辑端口 B 抓包，按 IPv4 五元组匹配 | 每个周期接收数 > 4950 |
| 控制报文处理 | DUTC 静态 ARP；抓包按 IPv4 五元组过滤 | 避免 OSPF、ARP 报文被计入 |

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
interface <PortA>
no switchport
no shutdown
ip address 10.0.12.1/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface <PortB>
no switchport
no shutdown
ip address 10.0.14.1/24
ip ospf network point-to-point
ip ospf cost 10
exit
interface <PortC>
no switchport
no shutdown
ip address 10.0.15.1/24
ip ospf network point-to-point
ip ospf cost 5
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

DUTB：

```text
configure terminal
interface <PortA>
no switchport
no shutdown
ip address 10.0.12.2/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface <PortB>
no switchport
no shutdown
ip address 10.0.23.1/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface <PortC>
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
interface <PortA>
no switchport
no shutdown
ip address 10.0.23.2/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface <PortB>
no switchport
no shutdown
ip address 10.0.35.2/24
ip ospf network point-to-point
ip ospf cost 5
exit
interface <PortC>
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
interface <PortA>
no switchport
no shutdown
ip address 10.0.14.2/24
ip ospf network point-to-point
ip ospf cost 10
exit
interface <PortB>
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
interface <PortA>
no switchport
no shutdown
ip address 10.0.15.2/24
ip ospf network point-to-point
ip ospf cost 5
exit
interface <PortB>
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

### 4.2 基线检查与执行顺序

| 顺序 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 1 | 邻居检查 | `show ip ospf neighbor` | A~E 的所有直连邻居 `Full` |
| 2 | BFD 基线 | `show bfd session detail` | A/B 各 3 条、C/D/E 各 2 条 `Session State : Up` |
| 3 | 主路径检查 | `show ip ospf route`、`show ip route 3.3.3.3` | 存在 `3.3.3.3/32`，主下一跳 `10.0.12.2` |
| 4 | LFA 基线 | `show ip ospf fast-reroute per-prefix` | `3.3.3.3/32` 为 `link+node 2.2.2.2 10.0.15.2` |
| 5 | RIB 备份检查 | `show ip route 3.3.3.3` | `repair path: 10.0.15.2 via` |
| 6 | 负向检查 | `show ip ospf fast-reroute per-prefix` | 不出现 `3.3.3.3/32 ... 10.0.14.2` 的备份条目 |
| 7 | 转发基线 | `ping 3.3.3.3` | `0% packet loss` |

### 4.3 触发与流量发送

#### 4.3.1 周期 1：链路故障

| 触发 | 操作 | 预期 |
| --- | --- | --- |
| 开始打流 | 逻辑端口 A 按 1 包/ms 发送 5000 个报文 | 前 4s 流量经 A-B-C 正常转发 |
| 链路故障 | DUTB 的 PortA `shutdown` | A-B 邻居断开，B 节点仍在线 |
| 快速倒换 | link+node LFA 预装路径生效 | A 到 C 的下一跳切到 E 的 `10.0.15.2` |
| 连通性检查 | `ping 3.3.3.3` | `0% packet loss` |
| 收包统计 | 逻辑端口 B 抓包 | 接收数 > 4950 |

#### 4.3.2 周期 2：节点故障

| 触发 | 操作 | 预期 |
| --- | --- | --- |
| 开始打流 | 逻辑端口 A 按 1 包/ms 发送 5000 个报文 | 前 4s 流量经 A-B-C 正常转发 |
| 节点故障 | DUTB 的 PortA、PortB、PortC 全部 `shutdown` | B 整机退出转发 |
| 快速倒换 | link+node LFA 预装路径生效 | A 到 C 的下一跳切到 E 的 `10.0.15.2` |
| 连通性检查 | `ping 3.3.3.3` | `0% packet loss` |
| 收包统计 | 逻辑端口 B 抓包 | 接收数 > 4950 |

### 4.4 恢复

| 恢复动作 | 命令 | 预期 |
| --- | --- | --- |
| 周期 1 恢复 | DUTB 的 PortA `no shutdown` | A-B 邻居重新 `Full`，主路径回切 |
| 周期 1 复查 | `show ip route 3.3.3.3`、`show ip ospf fast-reroute per-prefix` | 主下一跳 `10.0.12.2`，LFA `link+node 2.2.2.2 10.0.15.2` |
| 周期 2 恢复 | DUTB 的 PortA、PortB、PortC `no shutdown` | B 重新加入 OSPF |
| 周期 2 复查 | `show ip route 3.3.3.3`、`show ip ospf fast-reroute per-prefix` | 主下一跳 `10.0.12.2`，LFA 和 `repair path` 回到基线 |
| 转发恢复 | `ping 3.3.3.3` | `0% packet loss` |

### 4.5 观测面

| 观测面 | 命令 / 方法 | 判定 |
| --- | --- | --- |
| 协议状态面 | `show ip ospf neighbor` | 基线 A~E 邻居 `Full`；故障后 B 相关邻居按场景断开；恢复后重新 `Full` |
| 协议状态面 | `show bfd session detail` | 基线各 DUT 的 OSPF BFD 会话均为 `Up` |
| 表项面（LFA） | `show ip ospf fast-reroute per-prefix` | `3.3.3.3/32` 为 `link+node 2.2.2.2 10.0.15.2` |
| 表项面（RIB） | `show ip route 3.3.3.3` | 主下一跳 `10.0.12.2`，`repair path: 10.0.15.2 via` |
| 转发面（周期 1） | 测试仪 1 包/ms 收发统计 | 接收数 > 4950 |
| 转发面（周期 2） | 测试仪 1 包/ms 收发统计 | 接收数 > 4950 |
| 恢复 / 资源面 | 每个周期恢复后复查路由、LFA 明细与 ping | 主路径和 LFA 回到基线 |

### 4.6 判定标准

- 步骤 1 至 7：邻居 `Full`，BFD 会话 `Up`，主下一跳 `10.0.12.2`，`3.3.3.3/32` 的 LFA 为 `link+node 2.2.2.2 10.0.15.2`，RIB `repair path` 为 `10.0.15.2`，`ping 3.3.3.3` 为 `0% packet loss`。
- 周期 1 链路故障后：A 到 `3.3.3.3` 和 `203.0.113.2` 的下一跳均为 `10.0.15.2`，`ping 3.3.3.3` 为 `0% packet loss`，接收数 > 4950。
- 周期 1 恢复后：A-B 邻居重新 `Full`，主下一跳回到 `10.0.12.2`，LFA 明细和 RIB `repair path` 回到 `10.0.15.2`。
- 周期 2 节点故障后：A 到 `3.3.3.3` 和 `203.0.113.2` 的下一跳均为 `10.0.15.2`，`ping 3.3.3.3` 为 `0% packet loss`，接收数 > 4950。
- 周期 2 恢复后：邻居、主路径、LFA 明细和 `repair path` 均回到基线。
- `Pass`：上述必检项全部满足，且第 5 章清理检查通过。
- `Fail`：LFA 类型、备份下一跳、任一周期故障后下一跳、任一周期收包数或恢复后状态不满足。
- `Blocked`：`show ip ospf fast-reroute per-prefix` 无 `Type` 列，或 `show ip route` 无 `repair path` 回显。

## 5. 清理与恢复

以 DUTA 为例，其余设备按各自接口和 Loopback 对称执行。仅对实际配置过 `ip ospf cost`、`ip ospf bfd`/`bfd interval` 的接口执行对应 `no` 命令。

```text
configure terminal
no router ospf
interface <PortA>
no shutdown
no ip ospf cost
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
interface <PortC>
no shutdown
no ip ospf cost
no ip ospf bfd
no bfd interval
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

DUTC 需额外执行 `no arp 203.0.113.2`。清理后检查：

```text
show running-config | include router ospf
show running-config | include fast-reroute
show ip ospf processes-count
show ip ospf neighbor
```

## 6. 备注 / 标准裁剪

| # | 项 | 说明 |
| --- | --- | --- |
| 1 | 保护类型语义 | 设备 `Type` 只有 `link` / `link+node`。本用例要求被选中的备份下一跳为 `link+node`，即同时覆盖链路故障和节点故障 |
| 2 | 备份选择 | D 是 link 保护候选，E 是 link+node 保护候选；A 经 D 的总开销 21，经 E 的总开销 10，E 应被选中。该选择基于开销，不依赖设备是否实现“节点保护优先”的 tie-break |
| 3 | 负向检查 | 基线必须确认 `3.3.3.3/32` 的备份不是 D（`10.0.14.2`）；否则说明设备选择了 link 保护候选，应记录实际 tie-break 行为 |
| 4 | 周期设计 | 周期 1 只关闭 A-B 链路，周期 2 关闭 B 的全部 OSPF 接口；两个周期使用同一个 link+node LFA，分别验证链路故障和节点故障 |
| 5 | 版本差异 | `Type` 列或 `repair path` 回显不可用时标记 `Blocked` |

## 7. 执行与结果记录

| 项 | 内容 |
| --- | --- |
| 执行时间 / 执行人 | 2026-12-02 / 自动化执行 |
| 结论 | `Pass` |
| 实际观测 | 基线邻居全部 `Full`，A/B 各 3 条、C/D/E 各 2 条 BFD 会话 `Up`；LFA 为 `3.3.3.3/32 link+node 2.2.2.2 10.0.15.2`，主路径 `10.0.12.2`，`repair path` 为 `10.0.15.2`。周期 1 关闭 DUTB PortA，接收 4993/5000，丢包 7 个（约 7ms）；恢复后主路径和 LFA 回到基线。周期 2 关闭 DUTB 全部三层接口，接收 4990/5000，丢包 10 个（约 10ms）；恢复后邻居、主路径和 LFA 回到基线。 |
| 证据 | 执行日志 `/tmp/opencode/ospf_lfa_0044_0045.log`（现场留存） |
| 关联缺陷 / 需求 | 无 |

逐条结果（与用例编号一一对应）：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0045` | `Pass` | 周期 1 接收 4993/5000（约 7ms）；周期 2 接收 4990/5000（约 10ms）；LFA 为 `link+node 2.2.2.2 10.0.15.2` | 执行日志 / 抓包文件（现场留存） |
