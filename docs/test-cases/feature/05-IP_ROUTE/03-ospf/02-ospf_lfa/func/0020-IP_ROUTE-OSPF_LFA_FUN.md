# A-B 主链路故障后，OSPF LFA 将流量切换到 A-D-C 备份路径并恢复

## 1. 基本信息

- 用例编号：`0020`
- 用例标题：A-B 主链路故障后，OSPF LFA 将流量切换到 A-D-C 备份路径并恢复
- 所属特性 / 分组：`05-IP_ROUTE` / `OSPF配置` / `OSPF LFA`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 按实际执行环境填写；拓扑后端：能建立对应拓扑 |
| 软件版本 | 接受本用例命令 |
| License | 无 |
| 端口数量 | 按拓扑需要 2~4 个三层接口 |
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

| 链路 | 网段 | 端点地址 | 开销 |
| --- | --- | --- | --- |
| A-B | 10.0.12.0/24 | A=10.0.12.1，B=10.0.12.2 | 1 |
| B-C | 10.0.23.0/24 | B=10.0.23.1，C=10.0.23.2 | 1 |
| C-D | 10.0.34.0/24 | C=10.0.34.1，D=10.0.34.2 | 1 |
| D-A | 10.0.41.0/24 | D=10.0.41.1，A=10.0.41.2 | 10 |
| Loopback0 | 主机路由 | A=1.1.1.1/32，B=2.2.2.2/32，C=3.3.3.3/32，D=4.4.4.4/32 | 1 |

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
interface PortD
no switchport
ip address 10.0.41.2/24
ip ospf network point-to-point
ip ospf cost 10
exit
interface loopback0
ip address 1.1.1.1/32
exit
router ospf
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
interface PortA
no switchport
ip address 10.0.12.2/24
ip ospf network point-to-point
exit
interface PortB
no switchport
ip address 10.0.23.1/24
ip ospf network point-to-point
exit
interface loopback0
ip address 2.2.2.2/32
exit
router ospf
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
interface PortB
no switchport
ip address 10.0.23.2/24
ip ospf network point-to-point
exit
interface PortC
no switchport
ip address 10.0.34.1/24
ip ospf network point-to-point
exit
interface loopback0
ip address 3.3.3.3/32
exit
router ospf
network 10.0.23.0/24 area 0
network 10.0.34.0/24 area 0
network 3.3.3.3/32 area 0
fast-reroute per-prefix enable
exit
end
```

DUTD：

```text
configure terminal
interface PortC
no switchport
ip address 10.0.34.2/24
ip ospf network point-to-point
exit
interface PortD
no switchport
ip address 10.0.41.1/24
ip ospf network point-to-point
ip ospf cost 10
exit
interface loopback0
ip address 4.4.4.4/32
exit
router ospf
network 10.0.34.0/24 area 0
network 10.0.41.0/24 area 0
network 4.4.4.4/32 area 0
fast-reroute per-prefix enable
exit
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 邻居基线检查 | 邻居基线检查 | `show ip ospf neighbor` | DUTA 与 DUTB、DUTD 的邻居状态均为 `Full` |
| LFA 覆盖基线 | LFA 覆盖基线 | `show ip ospf fast-reroute per-prefix` | `Protected by LFA` 大于 0 |
| LFA 类型与修复路径基线 | LFA 类型与修复路径基线 | `show ip ospf fast-reroute per-prefix`、`show ip route 3.3.3.3` | `3.3.3.3/32` 为 `link+node 2.2.2.2 10.0.41.1`，`repair path` 为 `10.0.41.1` |
| 主路径基线 | 主路径基线 | `show ip ospf route` | `3.3.3.3/32` 的下一跳为 `10.0.12.2` |
| 连通性基线 | 连通性基线 | `ping 3.3.3.3` | `0% packet loss` |
| 注入 A-B 主链路故障 | 注入 A-B 主链路故障 | 见 4.3 | 路由切换到 A-D-C 备份路径 |
| 恢复 A-B 主链路 | 恢复 A-B 主链路 | 见 4.4 | 主路径回切，邻居与 LFA 覆盖恢复 |
| 恢复 | A-B 主链路恢复 | DUTA `PortA` 执行 `no shutdown` | 邻居 `10.0.12.2` 恢复，`3.3.3.3/32` 回切到经 `10.0.12.2` 的主路径 |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |
| 观测 | 观测与判定 | 按 4.4 执行 | 见 4.4 判据 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | `show ip ospf neighbor` | 故障前邻居为 `Full`；故障后不再包含 `10.0.12.2`；恢复后重新包含 `10.0.12.2` |
| 协议配置面 | `show ip ospf fast-reroute per-prefix` | 故障前 `Fast-reroute per-prefix : enabled` 且 `Protected by LFA` 大于 0；恢复后 `Protected by LFA` 大于 0 |
| LFA 明细面 | `show ip ospf fast-reroute per-prefix`、`show ip route 3.3.3.3` | 故障前 `3.3.3.3/32` 为 `link+node 2.2.2.2 10.0.41.1`，`repair path` 为 `10.0.41.1` |
| 表项面 | `show ip ospf route` | `3.3.3.3/32` 的下一跳依次为 `10.0.12.2`（故障前）、`10.0.41.1`（故障中）、`10.0.12.2`（恢复后） |
| 路由表面 | `show ip route 3.3.3.3` | 故障中下一跳包含 `via 10.0.41.1`；恢复后下一跳包含 `via 10.0.12.2` |
| 转发面 | `ping 3.3.3.3` | 故障前、故障中、恢复后均为 `0% packet loss` |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

判定规则：

- 4.2 步骤 1 至 5 全部满足：邻居 `Full`，`Protected by LFA` 大于 0，`3.3.3.3/32` 为 `link+node 2.2.2.2 10.0.41.1`，`repair path` 为 `10.0.41.1`，主路径下一跳为 `10.0.12.2`，`ping 3.3.3.3` 丢包率为 0%。
- 4.3 触发后：`show ip route 3.3.3.3` 下一跳包含 `via 10.0.41.1`，`show ip ospf route` 中 `3.3.3.3/32` 的下一跳为 `10.0.41.1`，`ping 3.3.3.3` 丢包率为 0%。
- 4.4 恢复后：邻居重新包含 `10.0.12.2`，`show ip route 3.3.3.3` 下一跳包含 `via 10.0.12.2`，`Protected by LFA` 大于 0，`ping 3.3.3.3` 丢包率为 0%。

## 5. 清理

以 DUTA 为例，DUTB/DUTC/DUTD 按各自接口和 Loopback 对称执行：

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
interface PortD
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
show ip ospf neighbor
```

- 现场保留：默认清理。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 协议状态面 | 见 4.4 判据 |  |  |  |
| 协议配置面 | 见 4.4 判据 |  |  |  |
| LFA 明细面 | 见 4.4 判据 |  |  |  |
| 表项面 | 见 4.4 判据 |  |  |  |
| 路由表面 | 见 4.4 判据 |  |  |  |
| 转发面 | 见 4.4 判据 |  |  |  |
| 恢复 / 资源面 | 见 4.4 判据 |  |  |  |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0020` |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
