# RFC 6571 Triangle 拓扑中直连链路故障后可通过第三条边恢复

## 1. 基本信息

- 用例编号：`0340`
- 用例标题：RFC 6571 Triangle 拓扑中直连链路故障后可通过第三条边恢复
- 所属特性 / 分组：`05-IP_ROUTE` / `OSPF配置` / `OSPF LFA`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 按实际执行环境填写；拓扑后端：三设备三角拓扑可建立 |
| 软件版本 | 支持 `fast-reroute per-prefix enable` |
| License | 无 |
| 端口数量 | 每台设备 2 个三层接口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
                        +----------+                   +----------+
StreamPort.A <=> PortD--|   DUTA   |--PortA <=> PortA--|   DUTB   |
                        +-+-----+--+                   +----+-----+
                          |     |                           |
                        PortB PortC                         |
                          |     |                         PortB
                        PortB PortC                         |
                          |     |                           |
                        +-+-----+--+                        |
StreamPort.B <=> PortD--|   DUTC   |--PortA-----------------+
                        +----------+
```

| 本端 | DUTB | DUTC |
| --- | --- | --- |
| DUTA | PortA-PortA | PortB-PortB |
| DUTB | — | PortB-PortA |

                          |     |                           |
                          |     |                         PortB
                          |     |                           |

| 设备 | 角色 | 接口 | 地址 | 开销 | 连接对端 |
| --- | --- | --- | --- | --- | --- |
| DUTA | C1 | PortA | 10.0.12.1/24 | 1 | DUTB PortA |
| DUTA | C1 | PortB | 10.0.13.1/24 | 1 | DUTC PortB |
| DUTB | C2 | PortA | 10.0.12.2/24 | 1 | DUTA PortA |
| DUTB | C2 | PortB | 10.0.23.1/24 | 1 | DUTC PortA |
| DUTC | E1 | PortB | 10.0.13.2/24 | 1 | DUTA PortB |
| DUTC | E1 | PortA | 10.0.23.2/24 | 1 | DUTB PortB |
| 各设备 | — | loopback0 | A=1.1.1.1/32、B=2.2.2.2/32、C=3.3.3.3/32 | 1 | — |

## 3. 预置条件

### 3.1 初始状态

- 初始状态：接口处于默认二层状态；OSPF 进程、Loopback、L3 地址和 LFA 配置为空；拓扑后端已建立并启用对应链路

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
interface PortA
no switchport
ip address 10.0.12.1/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface PortB
no switchport
ip address 10.0.13.1/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface loopback0
ip address 1.1.1.1/32
exit
router ospf
network 10.0.12.0/24 area 0
network 10.0.13.0/24 area 0
network 1.1.1.1/32 area 0
exit
end
```

DUTB、DUTC 按第 2 节地址与开销对称配置，并在各设备 OSPF 进程视图使能：

```text
fast-reroute per-prefix enable
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 邻居 | 邻居 | `show ip ospf neighbor` | A-B、A-C、B-C 邻居 `Full` |
| LFA 使能 | LFA 使能 | `show ip ospf fast-reroute per-prefix` | `Area 0.0.0.0`；`Fast-reroute per-prefix : enabled` |
| 区域内前缀 | 区域内前缀 | `show ip ospf fast-reroute per-prefix` | `LFA prefixes` 大于 0 |
| 受保护前缀 | 受保护前缀 | `show ip ospf fast-reroute per-prefix` | `Protected by LFA` 大于 0 |
| 主路径 | 主路径 | `show ip ospf route` | `3.3.3.3/32` 经 `via 10.0.13.2` |
| 连通性 | 连通性 | `ping 3.3.3.3` | `0% packet loss` |
| 恢复 | 直连链路恢复 | DUTA `PortB` 执行 `no shutdown` | 路由回到 `via 10.0.13.2` |
| 恢复 | LFA 复核 | 执行 `show ip ospf fast-reroute per-prefix` | `Protected by LFA` 大于 0 |
| 恢复 | 连通性 | 执行 `ping 3.3.3.3` | `0% packet loss` |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |
| 观测 | 观测与判定 | 按 4.4 执行 | 见 4.4 判据 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | `show ip ospf neighbor` | A-B、A-C、B-C 邻居 `Full` |
| 表项面 | `show ip route 3.3.3.3`、`show ip ospf route` | 故障前经 `10.0.13.2`，故障后经 `10.0.12.2` |
| 计数 / 告警面 | `show ip ospf fast-reroute per-prefix` | `Protected by LFA` 大于 0，恢复后重新大于 0 |
| 转发面 | `ping 3.3.3.3` | 丢包率 = 0% |
| 恢复 / 资源面 | 恢复后的路由与 LFA 计数 | 主路径与保护计数恢复 |

判定规则：

- 步骤 1：`show ip ospf neighbor` 中 A-B、A-C、B-C 邻居均为 `Full`。
- 步骤 2：`show ip ospf fast-reroute per-prefix` 显示 `Area 0.0.0.0` 和 `Fast-reroute per-prefix : enabled`，`LFA prefixes` 大于 0，`Protected by LFA` 大于 0。
- 步骤 3：`show ip ospf route` 中 `3.3.3.3/32` 的下一跳为 `via 10.0.13.2`；`ping 3.3.3.3` 丢包率 = 0%。
- 步骤 4：关闭 `PortB` 后，`show ip route 3.3.3.3` 出现 `10.0.12.2, via <接口>`，`show ip ospf route` 中 `3.3.3.3/32` 切换为 `via 10.0.12.2`。
- 步骤 5：故障期间 `ping 3.3.3.3` 丢包率 = 0%。
- 步骤 6：恢复 `PortB` 后，路由回到 `via 10.0.13.2`，`Protected by LFA` 大于 0，`ping 3.3.3.3` 丢包率 = 0%。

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
interface PortB
no shutdown
no ip ospf cost
no ip ospf network
no ip address
switchport
exit
no interface loopback0
end
```

拓扑中的 A PortC 与 C PortC 未配置，不需要额外清理。清理后检查：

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
| `0340` |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
