# RFC 5286 Figure 1 反例中 N1-D 开销 30 不满足无环不等式，S 到 D 的 Loopback 不再受 LFA 保护

## 1. 基本信息

- 用例编号：`0310`
- 用例标题：RFC 5286 Figure 1 反例中 N1-D 开销 30 不满足无环不等式，S 到 D 的 Loopback 不再受 LFA 保护
- 所属特性 / 分组：`05-IP_ROUTE` / `OSPF配置` / `OSPF LFA`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 按实际执行环境填写；拓扑后端：四设备环形拓扑可建立 |
| 软件版本 | 支持 `fast-reroute per-prefix enable` |
| License | 无 |
| 端口数量 | 每台设备 2 个三层接口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
   +--------+                   +--------+
   |  DUTA  |--PortA <=> PortA--|  DUTB  |
   +--------+                   +--------+
       |                            |
     PortD                        PortB
       |                            |
     PortD                        PortB
       |                            |
   +--------+                   +--------+
   |  DUTD  |--PortC <=> PortC--|  DUTC  |
   +--------+                   +--------+
```

| 设备 | 接口 | 对端设备 | 对端接口 |
| --- | --- | --- | --- |
| DUTA | PortA | DUTB | PortA |
| DUTA | PortD | DUTD | PortD |
| DUTB | PortA | DUTA | PortA |
| DUTB | PortB | DUTC | PortB |
| DUTC | PortB | DUTB | PortB |
| DUTC | PortC | DUTD | PortC |
| DUTD | PortC | DUTC | PortC |
| DUTD | PortD | DUTA | PortD |
| 各设备 | loopback0 | — |  |

## 3. 预置条件

### 3.1 初始状态

- 初始状态：接口处于默认二层状态；OSPF 进程、Loopback、L3 地址和 LFA 配置为空；拓扑后端已建立并启用对应链路

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA、DUTB、DUTC、DUTD 的配置与 0300 相同，唯一差异是 DUTC `PortC` 和 DUTD `PortC` 的 OSPF 开销为 30：

```text
interface PortC
no switchport
ip address 10.0.34.1/24
ip ospf network point-to-point
ip ospf cost 30
exit
```

全部邻居 `Full` 后，在各设备 OSPF 进程视图执行：

```text
fast-reroute per-prefix enable
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 邻居 | 邻居 | `show ip ospf neighbor` | 所有邻居 `Full` |
| LFA 使能 | LFA 使能 | `show ip ospf fast-reroute per-prefix` | `Area 0.0.0.0`；`Fast-reroute per-prefix : enabled` |
| 区域内前缀 | 区域内前缀 | `show ip ospf fast-reroute per-prefix` | `LFA prefixes` 大于 0 |
| LFA 计算 | LFA 计算 | `show ip ospf fast-reroute per-prefix` | `Calculation` 的 `runs` 大于 0 |
| 受保护前缀 | 受保护前缀 | `show ip ospf fast-reroute per-prefix` | `Protected by LFA : 1`（仅剩 C-D 直连网段，S 到 D 的 Loopback 不受保护） |
| 主路径 | 主路径 | `show ip ospf route` | `3.3.3.3/32` 经 `via 10.0.12.2` |
| 连通性 | 连通性 | `ping 3.3.3.3` | `0% packet loss` |
| 恢复 | 主链路恢复 | DUTA `PortA` 执行 `no shutdown` | 路由回到 `via 10.0.12.2` |
| 恢复 | 连通性 | 执行 `ping 3.3.3.3` | `0% packet loss` |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |
| 观测 | 观测与判定 | 按 4.4 执行 | 见 4.4 判据 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | `show ip ospf neighbor` | 所有邻居 `Full` |
| 表项面 | `show ip route 3.3.3.3`、`show ip ospf route` | 故障前经 `10.0.12.2`，故障后经 `10.0.41.1` |
| 计数 / 告警面 | `show ip ospf fast-reroute per-prefix` | 基线 `Protected by LFA : 1`，`Calculation` 的 `runs` 大于 0 |
| 转发面 | `ping 3.3.3.3` | 丢包率 = 0% |
| 恢复 / 资源面 | 恢复后的路由回显 | 下一跳回到 `10.0.12.2` |

判定规则：

- 步骤 1：`show ip ospf neighbor` 中所有邻居均为 `Full`。
- 步骤 2：`show ip ospf fast-reroute per-prefix` 显示 `Area 0.0.0.0` 和 `Fast-reroute per-prefix : enabled`。
- 步骤 3：`LFA prefixes` 大于 0，`Calculation` 的 `runs` 大于 0，`Protected by LFA : 1`。
- 步骤 4：`show ip ospf route` 中 `3.3.3.3/32` 的下一跳为 `via 10.0.12.2`；`ping 3.3.3.3` 丢包率 = 0%。
- 步骤 5：关闭 `PortA` 后，`show ip route 3.3.3.3` 出现 `10.0.41.1, via <接口>`，`show ip ospf route` 中 `3.3.3.3/32` 的下一跳为 `via 10.0.41.1`。
- 步骤 6：故障收敛后 `ping 3.3.3.3` 丢包率 = 0%。
- 步骤 7：恢复 `PortA` 后，路由回到 `via 10.0.12.2`，`ping 3.3.3.3` 丢包率 = 0%。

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
interface PortB/PortC/PortD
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
| 表项面 | 见 4.4 判据 |  |  |  |
| 计数 / 告警面 | 见 4.4 判据 |  |  |  |
| 转发面 | 见 4.4 判据 |  |  |  |
| 恢复 / 资源面 | 见 4.4 判据 |  |  |  |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0310` |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
