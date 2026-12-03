# OSPF 邻居与路由稳定后反复使能和删除 LFA，协议状态与转发路径保持正常

> 本文依据 `docs/spec/test-case-template.md` 编写；文档中的子用例与用例编号一一对应。
> 自动化实现：`0340-IP_ROUTE-OSPF_LFA.test.ts`（可选，手工执行时省略）

## 1. 基本信息

- 用例编号：`0340`
- 用例标题：OSPF 邻居与路由稳定后反复使能和删除 LFA，协议状态与转发路径保持正常
- 所属特性 / 分组：`05-IP_ROUTE` / `OSPF配置` / `OSPF LFA`
- 级别 / 类型：P1 / 功能
- 执行方式：自动化工具 / 手工
- 预估耗时：约 2 分钟
- 关联：`test/feature/05-IP_ROUTE/03-ospf/02-ospf_lfa/`；设计模板见 [test-case-template.md](../../../../../spec/test-case-template.md)

### 1.1 标准依据

| 标准 / RFC | 条款 | 本用例验证的要求 |
| --- | --- | --- |
| RFC 2328 | Hello、邻居状态机、LSA、SPF | OSPF 邻居与路由在配置变更期间保持稳定 |
| RFC 5286 | 1、2、3 | 逐前缀 LFA 的使能、撤销与修复路径安装 |
| RFC 6571 | LFA 适用性 | 并行链路场景的 LFA 保护状态 |

### 1.2 能力前提

| 项 | 要求 | 说明 |
| --- | --- | --- |
| 设备能力 / 版本 | 支持 OSPF 逐前缀 LFA | 以 CLI 是否接受命令为准 |
| 端口形态 | 每台 DUT 至少 3 个三层接口 | 两个 OSPF 接口 + 一个测试仪接入接口 |
| 拓扑后端 | 能建立两设备双链路 | 邻居无法 `Full` 时标记 `Blocked` |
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
| 逻辑端口 A ↔ DUTA PortD | 198.51.100.0/24 | A 侧 198.51.100.1 | 1 |
| A-B 主链路 | 10.0.12.0/24 | A=10.0.12.1，B=10.0.12.2 | 1 / 1 |
| A-B 备链路 | 10.0.21.0/24 | A=10.0.21.1，B=10.0.21.2 | 10 / 10 |
| DUTB PortD ↔ 逻辑端口 B | 203.0.113.0/24 | B 侧 203.0.113.1 | 1 |
| Loopback0 | 主机路由 | A=1.1.1.1/32，B=2.2.2.2/32 | 1 |

A 到 `203.0.113.0/24` 的主路径经 A-B 主链路，LFA 备份下一跳为同一邻居 B 的备链路：

- 主路径开销：`A-B` 1 + B 侧直连网段 1 = 2。
- 备份路径开销：`A-B` 10 + B 侧直连网段 1 = 11。
- B 到该前缀为直连，`D(B,prefix)=1`；`D(B,A)=1`，`D(A,prefix)=2`，`1 < 3` 成立，B 通过备链路可作为 LFA。
- 主备链路指向同一邻居 B，区别在出接口和下一跳地址。

## 3. 预置条件

### 3.1 协议基线参数

| 参数 | 取值 | 说明 |
| --- | --- | --- |
| OSPF 进程 | 0（`router ospf`） | 同一 VRF 仅支持一个进程 |
| Area | 0 | 单区域 |
| Network Type | point-to-point | 避免广播网络 DR/BDR 影响邻居状态 |
| Hello / Dead | 10s / 40s | 设备默认值 |
| LFA | 初始不配置 | 基线和变更由用例步骤控制 |

### 3.2 初始状态

- 接口处于默认二层状态；OSPF 进程、Loopback、L3 地址、接口开销和 LFA 配置为空。
- 拓扑后端已建立两设备双链路及两个测试仪接入链路。
- 现场保留：默认清理。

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
exit
interface <PortC>
no switchport
no shutdown
ip address 10.0.21.1/24
ip ospf network point-to-point
ip ospf cost 10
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
interface <PortC>
no switchport
no shutdown
ip address 10.0.21.2/24
ip ospf network point-to-point
ip ospf cost 10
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
router ospf
network 10.0.12.0/24 area 0
network 10.0.21.0/24 area 0
network 203.0.113.0/24 area 0
network 2.2.2.2/32 area 0
exit
end
```

### 4.2 基线检查与执行顺序

| 顺序 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 1 | 邻居基线 | `show ip ospf neighbor` | DUTA、DUTB 邻居均为 `Full` |
| 2 | 主路径基线 | `show ip route 203.0.113.2` | 下一跳为 `10.0.12.2` |
| 3 | 连通性基线 | `ping 2.2.2.2`、`ping 1.1.1.1` | 双向均为 `0% packet loss` |
| 4 | LFA 基线 | `show running-config \| include fast-reroute` | 无 `fast-reroute per-prefix enable` |
| 5 | LFA 状态基线 | `show ip ospf fast-reroute per-prefix` | `Area 0.0.0.0` 下 `Fast-reroute per-prefix` 为 `disabled` |
| 6 | 使能 LFA | DUTA 进程视图执行 `fast-reroute per-prefix enable` | 配置写入；LFA 变为 `enabled` |
| 7 | 使能后检查 | `show ip route 203.0.113.2`、`show ip ospf neighbor`、`ping 2.2.2.2` | `repair path` 为 `10.0.21.2`；邻居 `Full`；主下一跳不变；ping 丢包率 0% |
| 8 | 删除 LFA | DUTA 进程视图执行 `no fast-reroute per-prefix enable` | 配置移除；LFA 变为 `disabled` |
| 9 | 删除后检查 | `show ip route 203.0.113.2`、`show ip ospf neighbor`、`ping 2.2.2.2` | 无 `repair path`；邻居 `Full`；主下一跳不变；ping 丢包率 0% |
| 10 | 重复变更 | 按步骤 6 至 9 连续执行 3 轮 | 每轮结果一致，无配置残留和协议异常 |

### 4.3 触发与流量发送

本用例不注入链路故障，也不发送测试仪流量；触发条件为 DUTA 上反复使能和删除 LFA。

| 触发 / 观测项 | 操作或方法 | 预期 |
| --- | --- | --- |
| 周期 1 使能 | `fast-reroute per-prefix enable` | `Fast-reroute per-prefix: enabled`，`203.0.113.0/24` 备份下一跳为 `10.0.21.2`，RIB `repair path: 10.0.21.2 via` |
| 周期 1 删除 | `no fast-reroute per-prefix enable` | `Fast-reroute per-prefix: disabled`，RIB 无 `repair path` |
| 周期 2 使能 / 删除 | 同周期 1 | 结果与周期 1 一致 |
| 周期 3 使能 / 删除 | 同周期 1 | 结果与周期 1 一致 |
| 协议状态 | 每轮变更后执行 `show ip ospf neighbor` | 邻居始终为 `Full`，无中断或重新建立 |
| 转发面 | 每轮变更后执行 `ping 2.2.2.2`，结束后执行 `ping 1.1.1.1` | 均为 `0% packet loss` |

### 4.4 恢复

用例不制造故障，3 轮变更结束后 LFA 回到未配置的基线状态；随后按第 5 章清理。

| 恢复动作 | 命令 | 预期 |
| --- | --- | --- |
| LFA 回到基线 | `no fast-reroute per-prefix enable` | `Fast-reroute per-prefix: disabled`，RIB 无 `repair path` |
| 邻居与转发复查 | `show ip ospf neighbor`、`ping 2.2.2.2`、`ping 1.1.1.1` | 邻居 `Full`，双向丢包率 0% |

### 4.5 观测面

| 观测面 | 命令 / 方法 | 判定 |
| --- | --- | --- |
| 协议状态面 | `show ip ospf neighbor` | DUTA、DUTB 邻居始终为 `Full` |
| LFA 状态面 | `show ip ospf fast-reroute per-prefix` | 使能后为 `enabled`，删除后为 `disabled` |
| 配置面 | `show running-config \| include fast-reroute` | 使能后存在配置项，删除后无残留 |
| 表项面（RIB） | `show ip route 203.0.113.2` | 主下一跳始终为 `10.0.12.2`；使能时有 `repair path: 10.0.21.2`，删除后该字段消失 |
| 转发面 | `ping 2.2.2.2`、`ping 1.1.1.1` | 每轮变更后均为 `0% packet loss` |
| 恢复 / 资源面 | 3 轮变更后复查邻居、路由、LFA 状态 | 回到基线，无配置和表项残留 |

### 4.6 判定标准

- 4.2 步骤 1 至 5 全部满足：邻居 `Full`，主下一跳为 `10.0.12.2`，双向 ping 丢包率为 0%，LFA 初始为 `disabled` 且无配置残留。
- 每轮使能后满足：running-config 存在 `fast-reroute per-prefix enable`，LFA 为 `enabled`，`203.0.113.0/24` 备份下一跳为 `10.0.21.2`，RIB `repair path` 为 `10.0.21.2`，邻居 `Full`，主下一跳不变，ping 丢包率为 0%。
- 每轮删除后满足：running-config 无 `fast-reroute per-prefix enable`，LFA 为 `disabled`，RIB 无 `repair path`，邻居 `Full`，主下一跳不变，ping 丢包率为 0%。
- 连续 3 轮结果一致，且第 5 章清理成功：结论为 `Pass`。
- 任一轮次出现邻居中断、主路径变化、`repair path` 残留或 ping 丢包：结论为 `Fail`。
- 设备不支持 LFA、拓扑无法建立邻居，或命令回显缺少 `Fast-reroute per-prefix` / `repair path`：结论为 `Blocked`。

## 5. 清理与恢复

DUTA：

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
interface <PortC>
no shutdown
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

DUTB 按相同接口和 Loopback 对称执行：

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
interface <PortC>
no shutdown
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

清理后检查：

```text
show running-config | include router ospf
show running-config | include fast-reroute
show ip ospf processes-count
show ip ospf neighbor
```

## 6. 备注 / 标准裁剪

| # | 项 | 说明 |
| --- | --- | --- |
| 1 | 命令拼写 | 设备实际命令为 OSPF 进程视图下的 `fast-reroute per-prefix enable`，不是 `ip fast-reroute per-prefix enable`；接口视图另有 `ip ospf fast-reroute per-prefix ...` 角色命令 |
| 2 | 与 0010 的差异 | 0010 是不依赖邻居的 CLI 使能 / 去使能用例；本用例要求 OSPF 邻居和路由已稳定，并反复变更 3 轮 |
| 3 | 与 0180 的差异 | 0180 通过修改接口开销使 LFA 无环条件不满足；本用例直接反复使能和删除全局 LFA 功能 |
| 4 | 无流量注入 | 本用例用双向 ping 验证转发面，不占用测试仪流量端口 |
| 5 | 状态判定 | 删除 LFA 后要求 running-config 无残留、LFA 为 `disabled`、RIB 无 `repair path`，避免只检查命令回显 |
| 6 | 异常处理 | 失败时保存每轮 `show ip ospf neighbor`、LFA 明细、路由和 ping 回显 |

## 7. 执行与结果记录

| 项 | 内容 |
| --- | --- |
| 执行时间 / 执行人 | 2026-12-03 / 自动化执行 |
| 结论 | `Pass` |
| 实际观测 | 连续 3 轮使能 / 删除 LFA。使能后 `Fast-reroute per-prefix : enabled`、`Protected by LFA : 2`，`203.0.113.2` 的 `repair path` 为 `10.0.21.2`；删除后 `disabled`、`Protected by LFA : 0`、`Installed / withdrawn : 2 / 2`，RIB 中无 `repair path`；每轮 `ping 2.2.2.2` 均为 0% 丢包，邻居始终 `Full`、主下一跳始终 `10.0.12.2`。 |
| 证据 | 执行日志 `/tmp/opencode/ospf_lfa_0340.log`（现场留存） |
| 关联缺陷 / 需求 | 无 |

逐条结果（与用例编号一一对应）：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0340` | `Pass` | 3 轮使能/删除均正常：使能时 Protected by LFA=2、repair path 10.0.21.2；删除后 LFA disabled、无 repair path；ping 始终 0% | 执行日志 / 回显（现场留存） |
