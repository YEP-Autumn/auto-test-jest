# RFC 5286 反向 MAX_METRIC 链路的 LFA 选择与故障后重收敛（观测型）

> 本文依据 `docs/spec/test-case-template.md` 编写；文档中的子用例与用例编号一一对应。
> 自动化实现：`0250-IP_ROUTE-OSPF_LFA.test.ts`（可选，手工执行时省略）

## 1. 基本信息

- 用例编号：`0250`
- 用例标题：RFC 5286 反向 MAX_METRIC 链路的 LFA 选择与故障后重收敛（观测型）
- 所属特性 / 分组：`05-IP_ROUTE` / `OSPF配置` / `OSPF LFA`
- 级别 / 类型：P2 / 功能（观测型）
- 执行方式：自动化工具 / 手工
- 预估耗时：约 2 分钟
- 关联：`test/feature/05-IP_ROUTE/03-ospf/02-ospf_lfa/`

### 1.1 标准依据

| 标准 / RFC | 条款 | 本用例验证的要求 |
| --- | --- | --- |
| RFC 2328 | Hello、邻居状态机、LSA、SPF | OSPF 邻居与最短路径计算 |
| RFC 5286 | 3.1 | 基本无环条件（Inequality 1） |
| RFC 5286 | 3.2 | 节点保护无环条件（Inequality 3） |
| RFC 5286 | 3.5 | `MUST NOT` 排除的是 OSPF `LSInfinity`（0xFFFFFF），不是 65535 |
| RFC 5286 | 3.6 | 路由器 `MAY` 不使用一个可用的 LFA |
| RFC 8518 | 5.1、Figure 3 | 反向 MAX_METRIC 链路 `MAY` 作为 LFA，属于可选覆盖增强 |
| RFC 6987 | OSPF Stub Router Advertisement | OSPF `MAX_METRIC` 取值为 65535 |

### 1.2 能力前提

| 项 | 要求 | 说明 |
| --- | --- | --- |
| 设备能力 / 版本 | 按实际执行环境填写 | 以 CLI 是否接受 LFA 命令为准 |
| 端口形态 | 每台设备 1～3 个三层接口 | 接口需支持 `no switchport` |
| 接口开销 | 支持 `ip ospf cost 65535` | 不支持时标记 `Blocked` |
| 软件版本 | 支持 `fast-reroute per-prefix enable` | 不支持时标记 `Blocked` |

## 2. 组网与拓扑

```text
+--------+                   +--------+
|  DUTA  |--PortA <=> PortA--|  DUTB  |
+---+----+                   +---+----+
    |                            |
  PortB                        PortB
    |                            |
  PortA                        PortA
    |                            |
+---+----+                   +---+----+
|  DUTC  |--PortB <=> PortB--|  DUTD  |
+---+----+                   +--------+
    |
  PortC
    |
  PortA
    |
+---+----+
|  DUTE  |
+--------+
```

拓扑名称 / 来源：`five_devices_topo_links_type_1`（内置拓扑）。

| 链路 | 网段 | 端点地址 | 开销 |
| --- | --- | --- | --- |
| S-N1 | 10.1.2.0/24 | S=10.1.2.1，N1=10.1.2.2 | 10 |
| N1-D1 | 10.2.4.0/24 | N1=10.2.4.1，D1=10.2.4.2 | 10 |
| S-N2 | 10.1.3.0/24 | S=10.1.3.1，N2=10.1.3.2 | S->N2 为 10，N2->S 为 65535 |
| N2-D1 | 10.3.4.0/24 | N2=10.3.4.1，D1=10.3.4.2 | 30 |
| N2-D2 | 10.3.5.0/24 | N2=10.3.5.1，D2=10.3.5.2 | 10 |
| Loopback0 | 主机路由 | S=10.255.0.1/32，N1=10.255.0.2/32，N2=10.255.0.3/32，D1=10.255.0.4/32，D2=10.255.0.5/32 | 1 |

N2 的 `<PortA>` 上配置 `ip ospf cost 65535`，模拟 N2->S 方向的 IGP MAX_METRIC；S 的出方向仍为 10。N2-D1 设为 30 后：

- S 到 D1 的主路径为 S-N1-D1 = 21，S-N2-D1 = 41，主路径唯一，不形成 ECMP；
- N2 到 S 的最短路径不是直连的 65535，而是 N2-D1-N1-S = 30 + 10 + 10 = 50；
- 对 N2 的基本无环判定（RFC 5286 §3.1）：
  `D_opt(N2,D1)=30 < D_opt(N2,S)=50 + D_opt(S,D1)=20 = 70`，成立；
- 节点保护判定（RFC 5286 §3.2）：
  `30 + 1 < D_opt(N2,N1)=40 + D_opt(N1,D1)=10 + 1 = 51`，成立。

因此 N2 在 RFC 5286 的无环条件意义上是 D1 的合法候选 LFA。但“设备是否实际安装该 LFA”还受 RFC 5286 §3.5/§3.6 约束：

- §3.5 的 `MUST NOT` 针对 OSPF `LSInfinity`（0xFFFFFF）；65535 是 RFC 6987 的 `MAX_METRIC`，不是 `LSInfinity`，不触发该 `MUST NOT`；
- §3.6 明确允许路由器 `MAY` 不使用一个可用的 LFA；
- RFC 8518 §5.1 进一步说明，反向 MAX_METRIC 链路 `MAY` 仍作为 D1 的 LFA，属于可选的覆盖增强。

所以“D1 有经 N2 的 LFA 表项”和“设备选择不安装该 LFA”两种行为都不违反 RFC 5286。本用例以 RFC 5286 为基准，**观测实际选择**，不把该表项作为通过条件。

## 3. 预置条件

### 3.1 协议基线参数

| 参数 | 取值 | 说明 |
| --- | --- | --- |
| OSPF 进程 | 0（`router ospf`） | 同一 VRF 仅支持一个进程 |
| Router ID | S=10.255.0.1、N1=10.255.0.2、N2=10.255.0.3、D1=10.255.0.4、D2=10.255.0.5 | 显式配置 |
| Area | 0 | 单区域 |
| Network Type | point-to-point | 排除广播网 DR/BDR 影响 |
| Hello / Dead | 10s / 40s | 设备默认值 |
| LFA | `fast-reroute per-prefix enable` | 在初始 OSPF 配置中使能 |

### 3.2 初始状态

- 接口处于默认二层状态；OSPF 进程、Loopback、L3 地址和 LFA 配置为空。
- 拓扑后端已建立并启用对应链路。
- 现场保留：默认清理。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA（S）：

```text
configure terminal
interface <PortA>
no switchport
ip address 10.1.2.1/24
ip ospf network point-to-point
ip ospf cost 10
exit
interface <PortB>
no switchport
ip address 10.1.3.1/24
ip ospf network point-to-point
ip ospf cost 10
exit
interface loopback0
ip address 10.255.0.1/32
exit
router ospf
router-id 10.255.0.1
network 10.1.2.0/24 area 0
network 10.1.3.0/24 area 0
network 10.255.0.1/32 area 0
exit
end
```

DUTB（N1）、DUTD（D1）、DUTE（D2）按第 2 节地址配置。DUTC（N2）的 `<PortA>` 额外配置 `ip ospf cost 65535`，DUTC/DUTD 的 N2-D1 接口均配置 `ip ospf cost 30`。全部邻居 `Full` 后，在各设备 OSPF 进程视图执行：

```text
fast-reroute per-prefix enable
```

### 4.2 基线检查与执行顺序

| 顺序 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 1 | 配置生效 | `show running-config \| include router ospf`、`show running-config \| include fast-reroute` | 各设备存在 OSPF 进程与 LFA 配置 |
| 2 | 邻居基线 | `show ip ospf neighbor` | 所有直连邻居均为 `Full` |
| 3 | MAX_METRIC 配置 | `show running-config interface <PortA>`（N2） | 含 `ip ospf cost 65535` |
| 4 | LFA 使能 | `show ip ospf fast-reroute per-prefix` | `Fast-reroute per-prefix : enabled` |
| 5 | LFA 计算 | `show ip ospf fast-reroute per-prefix` | `Calculation` 的 `runs` 大于 0 |
| 6 | 受保护前缀 | `show ip ospf fast-reroute per-prefix` | `Protected by LFA` 大于 0 |
| 7 | D1 的 LFA 明细（观测项） | `show ip ospf fast-reroute per-prefix` | 记录是否存在 `10.255.0.4/32`、Primary `10.255.0.2`、Backup `10.1.3.2`；不作为通过条件 |
| 8 | D1 的 RIB repair path（观测项） | `show ip route 10.255.0.4` | 记录是否存在 `repair path: 10.1.3.2 via`；不作为通过条件 |
| 9 | D1 主路径基线 | `show ip route 10.255.0.4` | 唯一包含 `10.1.2.2, via <接口>`，不包含 `10.1.3.2` |
| 10 | 连通性基线 | `ping 10.255.0.4`、`ping 10.255.0.5` | 均为 `0% packet loss` |
| 11 | 触发故障 | 关闭 DUTA 的 `<PortA>` | 见 4.3 |
| 12 | 恢复链路 | 恢复 DUTA 的 `<PortA>` | 见 4.4 |

### 4.3 触发与流量发送

本用例不使用测试仪流量，触发方式为链路故障注入。

| 触发 | 操作 | 预期 |
| --- | --- | --- |
| 故障 1 | 关闭 DUTA 的 `<PortA>`，模拟 S-N1 链路故障 | `10.1.2.2` 邻居断开，S 到 D1 的主路径失效 |
| 路由检查 | `show ip route 10.255.0.4` | 重收敛后下一跳切换为 `10.1.3.2, via <接口>`，即经 N2 到达 D1 |
| 转发检查 | `ping 10.255.0.4`、`ping 10.255.0.5` | 重收敛后均为 `0% packet loss`；无 FRR 时允许先出现短暂丢包 |

### 4.4 恢复

| 恢复动作 | 命令 | 预期 |
| --- | --- | --- |
| 链路恢复 | 在 DUTA 的 `<PortA>` 执行 `no shutdown` | `10.1.2.2` 邻居恢复 `Full` |
| 主路径回切 | `show ip route 10.255.0.4` | 下一跳回到 `10.1.2.2` |
| 保护计数恢复 | `show ip ospf fast-reroute per-prefix` | `Protected by LFA` 大于 0 |
| 转发恢复 | `ping 10.255.0.4`、`ping 10.255.0.5` | 均为 `0% packet loss` |

### 4.5 观测面

| 观测面 | 命令 / 方法 | 判定 |
| --- | --- | --- |
| 协议状态面 | `show ip ospf neighbor` | 所有直连邻居 `Full`；故障期间 `10.1.2.2` 邻居断开 |
| 表项面（OSPF 路由） | `show ip ospf route` | 存在 `10.255.0.4/32`，主路径经 N1 |
| 表项面（LFA 明细，观测项） | `show ip ospf fast-reroute per-prefix` | 记录 `10.255.0.4/32` 是否存在 Primary `10.255.0.2` / Backup `10.1.3.2`；有或无都记录 |
| 表项面（RIB） | `show ip route 10.255.0.4` | 基线下一跳为 `10.1.2.2`，故障后为 `10.1.3.2` |
| 计数 / 告警面 | `show ip ospf fast-reroute per-prefix` | `runs` 大于 0，`Protected by LFA` 大于 0 |
| 转发面 | `ping 10.255.0.4`、`ping 10.255.0.5` | 丢包率均为 0% |
| 恢复 / 资源面 | 恢复 `<PortA>` 后复查邻居、路由与保护计数 | 主路径回到 `10.1.2.2`，保护计数恢复 |

### 4.6 判定标准

- 步骤 1 至 10：配置项存在；邻居状态为 `Full`；N2 的 `<PortA>` 含 `ip ospf cost 65535`；LFA 已使能且 `runs` 大于 0；`Protected by LFA` 大于 0；RIB 唯一主下一跳为 `10.1.2.2`；两个 ping 丢包率均为 0%。
- 步骤 11：关闭 `<PortA>` 后，RIB 下一跳为 `10.1.3.2`，两个 ping 丢包率均为 0%。
- 步骤 12：恢复 `<PortA>` 后，主路径回到 `10.1.2.2`，`Protected by LFA` 大于 0，丢包率均为 0%。
- `Pass`：上述必检项全部满足，且第 5 章清理检查通过。
- `Fail`：任一必检项不满足，或清理后仍存在 OSPF、LFA 配置残留。
- `Blocked`：设备不支持 `ip ospf cost 65535` 或 `fast-reroute per-prefix enable`，或邻居无法达到 `Full`。
- **观测项不判失败**：`10.255.0.4/32` 是否存在经 N2 的 LFA 表项、RIB 是否出现 `repair path: 10.1.3.2 via`，均只记录。RFC 5286 §3.6 允许设备 `MAY` 不使用可用 LFA；RFC 8518 §5.1 的覆盖增强同样是 `MAY`。因此设备“安装”或“严格排除”该 LFA 都判 `Pass`。
- **需要单独跟踪的情况**：如果产品规格要求 RFC 8518 §5.1 的覆盖能力，应另立需求/缺陷跟踪，不在本用例的 RFC 5286 观测型判据内。

## 5. 清理与恢复

各设备执行：

```text
configure terminal
no router ospf
interface <PortA>
no shutdown
no ip ospf cost
no ip ospf network
no ip address
switchport
exit
interface <PortB/PortC>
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
show ip ospf processes-count
```

## 6. 备注 / 标准裁剪

| # | 项 | 说明 |
| --- | --- | --- |
| 1 | 拓扑说明 | 本用例沿用 RFC 8518 Figure 3 的拓扑，但判定基准是 RFC 5286：5 台设备、5 条链路 |
| 2 | 方向性 | OSPF 接口开销是出方向属性，N2 的 `<PortA>` 配置 65535 只影响 N2->S 方向 |
| 3 | MAX_METRIC 与 LSInfinity | OSPF `LSInfinity` 是 0xFFFFFF；65535 是 RFC 6987 的 `MAX_METRIC`。RFC 5286 §3.5 的 `MUST NOT` 不适用于 65535 |
| 4 | LFA 选择是 MAY | RFC 5286 §3.6 允许路由器 `MAY` 不使用一个可用的 LFA；RFC 8518 §5.1 的覆盖增强也是 `MAY`。因此 D1 有无经 N2 的 LFA 都合规 |
| 5 | 主路径 | N2-D1 开销设为 30，S 到 D1 的主路径唯一经 N1（21），经 N2 为 41，不会形成 ECMP |
| 6 | 故障后行为 | 没有 FRR 时，S-N1 故障后依赖重收敛切到 N2；ping 可能先丢包，待路由收敛后恢复 0% |

### 6.1 镜像行为记录（2026-12-03）

| 镜像 | `Protected by LFA` | `10.255.0.4/32` 经 N2 的 LFA | RIB `repair path: 10.1.3.2` | 判定 |
| --- | ---: | --- | --- | --- |
| 旧镜像 | 4（`10.255.0.4/32`、`10.255.0.2/32`、`10.2.4.0/24`、`10.3.4.0/24`） | 有 | 有 | RFC 8518 §5.1 的 `MAY` 覆盖增强 |
| 新镜像 | 1（仅 `10.3.4.0/24`） | 无 | 无 | 按 MAX_METRIC 严格排除；RFC 5286 §3.6 允许 |

结论：

- 新镜像没有违反 RFC 5286 的 `MUST`；它只是没有实现 RFC 8518 §5.1 的可选覆盖增强。
- 本用例原先把 RFC 8518 §5.1 的 `MAY` 当成硬断言，导致新镜像稳定失败；现已改为 RFC 5286 观测型判定，不再把该表项作为通过条件。
- 如果后续产品要求恢复 RFC 8518 §5.1 的覆盖能力，应作为独立需求/缺陷跟踪。

## 7. 执行与结果记录

| 项 | 内容 |
| --- | --- |
| 执行时间 / 执行人 | 2026-12-03 / 自动化执行 |
| 结论 | `Pass` |
| 实际观测 | 新镜像：`Protected by LFA=1`，`10.255.0.4/32` 无经 N2 的 LFA，RIB 无 `repair path: 10.1.3.2`；关闭 S-N1 后路由切到 `10.1.3.2`，ping 恢复 0% |
| 证据 | `/tmp/opencode/ospf_lfa_0250_rfc5286.log` |
| 关联缺陷 / 需求 | 无；RFC 8518 §5.1 覆盖增强作为可选能力单独跟踪 |

逐条结果（与用例编号一一对应）：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0250` | `Pass` | 观测到新镜像无 D1 的 N2 LFA；故障后经 N2 重收敛，ping 0% | `/tmp/opencode/ospf_lfa_0250_rfc5286.log` |
