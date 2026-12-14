# RFC 5286 反向 MAX_METRIC 链路的 LFA 选择与故障后重收敛（观测型）

## 1. 基本信息

- 用例编号：`0320`
- 用例标题：RFC 5286 反向 MAX_METRIC 链路的 LFA 选择与故障后重收敛（观测型）
- 所属特性 / 分组：`05-IP_ROUTE` / `OSPF配置` / `OSPF LFA`
- 级别：P2
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 按实际执行环境填写；接口开销：支持 `ip ospf cost 65535` |
| 软件版本 | 支持 `fast-reroute per-prefix enable` |
| License | 无 |
| 端口数量 | 每台设备 1～3 个三层接口 |
| 测试仪端口数量 | 无 |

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

```text
|  DUTE  |
```
| 链路 | 网段 | 端点地址 | 开销 |
| --- | --- | --- | --- |
| S-N1 | 10.1.2.0/24 | S=10.1.2.1，N1=10.1.2.2 | 10 |
| N1-D1 | 10.2.4.0/24 | N1=10.2.4.1，D1=10.2.4.2 | 10 |
| S-N2 | 10.1.3.0/24 | S=10.1.3.1，N2=10.1.3.2 | S->N2 为 10，N2->S 为 65535 |
| N2-D1 | 10.3.4.0/24 | N2=10.3.4.1，D1=10.3.4.2 | 30 |
| N2-D2 | 10.3.5.0/24 | N2=10.3.5.1，D2=10.3.5.2 | 10 |
| Loopback0 | 主机路由 | S=10.255.0.1/32，N1=10.255.0.2/32，N2=10.255.0.3/32，D1=10.255.0.4/32，D2=10.255.0.5/32 | 1 |

## 3. 预置条件

### 3.1 初始状态

- 初始状态：接口处于默认二层状态；OSPF 进程、Loopback、L3 地址和 LFA 配置为空；拓扑后端已建立并启用对应链路

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA（S）：

```text
configure terminal
interface PortA
no switchport
ip address 10.1.2.1/24
ip ospf network point-to-point
ip ospf cost 10
exit
interface PortB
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

DUTB（N1）、DUTD（D1）、DUTE（D2）按第 2 节地址配置。DUTC（N2）的 `PortA` 额外配置 `ip ospf cost 65535`，DUTC/DUTD 的 N2-D1 接口均配置 `ip ospf cost 30`。全部邻居 `Full` 后，在各设备 OSPF 进程视图执行：

```text
fast-reroute per-prefix enable
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 配置 | 配置生效 | `show running-config \ | include router ospf`、`show running-config \ |
| 邻居基线 | 邻居基线 | `show ip ospf neighbor` | 所有直连邻居均为 `Full` |
| MAX_METRIC 配置 | MAX_METRIC 配置 | `show running-config interface PortA`（N2） | 含 `ip ospf cost 65535` |
| LFA 使能 | LFA 使能 | `show ip ospf fast-reroute per-prefix` | `Fast-reroute per-prefix : enabled` |
| LFA 计算 | LFA 计算 | `show ip ospf fast-reroute per-prefix` | `Calculation` 的 `runs` 大于 0 |
| 受保护前缀 | 受保护前缀 | `show ip ospf fast-reroute per-prefix` | `Protected by LFA` 大于 0 |
| D1 的 LFA 明细（观测项） | D1 的 LFA 明细（观测项） | `show ip ospf fast-reroute per-prefix` | 记录是否存在 `10.255.0.4/32`、Primary `10.255.0.2`、Backup `10.1.3.2`；不作为通过条件 |
| D1 的 RIB repair path（观测项） | D1 的 RIB repair path（观测项） | `show ip route 10.255.0.4` | 记录是否存在 `repair path: 10.1.3.2 via`；不作为通过条件 |
| D1 主路径基线 | D1 主路径基线 | `show ip route 10.255.0.4` | 唯一包含 `10.1.2.2, via <接口>`，不包含 `10.1.3.2` |
| 连通性基线 | 连通性基线 | `ping 10.255.0.4`、`ping 10.255.0.5` | 均为 `0% packet loss` |
| 触发故障 | 触发故障 | 关闭 DUTA 的 `PortA` | 见 4.3 |
| 恢复链路 | 恢复链路 | 恢复 DUTA 的 `PortA` | 见 4.4 |
| 恢复 | 链路恢复 | 在 DUTA 的 `PortA` 执行 `no shutdown` | `10.1.2.2` 邻居恢复 `Full` |
| 恢复 | 主路径回切 | `show ip route 10.255.0.4` | 下一跳回到 `10.1.2.2` |
| 恢复 | 保护计数恢复 | `show ip ospf fast-reroute per-prefix` | `Protected by LFA` 大于 0 |
| 恢复 | 转发恢复 | `ping 10.255.0.4`、`ping 10.255.0.5` | 均为 `0% packet loss` |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |
| 观测 | 观测与判定 | 按 4.4 执行 | 见 4.4 判据 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | `show ip ospf neighbor` | 所有直连邻居 `Full`；故障期间 `10.1.2.2` 邻居断开 |
| 表项面（OSPF 路由） | `show ip ospf route` | 存在 `10.255.0.4/32`，主路径经 N1 |
| 表项面（LFA 明细，观测项） | `show ip ospf fast-reroute per-prefix` | 记录 `10.255.0.4/32` 是否存在 Primary `10.255.0.2` / Backup `10.1.3.2`；有或无都记录 |
| 表项面（RIB） | `show ip route 10.255.0.4` | 基线下一跳为 `10.1.2.2`，故障后为 `10.1.3.2` |
| 计数 / 告警面 | `show ip ospf fast-reroute per-prefix` | `runs` 大于 0，`Protected by LFA` 大于 0 |
| 转发面 | `ping 10.255.0.4`、`ping 10.255.0.5` | 丢包率均为 0% |
| 恢复 / 资源面 | 恢复 `PortA` 后复查邻居、路由与保护计数 | 主路径回到 `10.1.2.2`，保护计数恢复 |

判定规则：

- 步骤 1 至 10：配置项存在；邻居状态为 `Full`；N2 的 `PortA` 含 `ip ospf cost 65535`；LFA 已使能且 `runs` 大于 0；`Protected by LFA` 大于 0；RIB 唯一主下一跳为 `10.1.2.2`；两个 ping 丢包率均为 0%。
- 步骤 11：关闭 `PortA` 后，RIB 下一跳为 `10.1.3.2`，两个 ping 丢包率均为 0%。
- 步骤 12：恢复 `PortA` 后，主路径回到 `10.1.2.2`，`Protected by LFA` 大于 0，丢包率均为 0%。
- **需要单独跟踪的情况**：如果产品规格要求 RFC 8518 §5.1 的覆盖能力，应另立需求/缺陷跟踪，不在本用例的 RFC 5286 观测型判据内。

## 5. 清理

各设备执行：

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
interface PortB/PortC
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

- 现场保留：默认清理。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 协议状态面 | 见 4.4 判据 |  |  |  |
| 表项面（OSPF 路由） | 见 4.4 判据 |  |  |  |
| 表项面（LFA 明细，观测项） | 见 4.4 判据 |  |  |  |
| 表项面（RIB） | 见 4.4 判据 |  |  |  |
| 计数 / 告警面 | 见 4.4 判据 |  |  |  |
| 转发面 | 见 4.4 判据 |  |  |  |
| 恢复 / 资源面 | 见 4.4 判据 |  |  |  |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0320` |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
