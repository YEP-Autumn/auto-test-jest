# OSPF LFA 非法 fast-reroute 参数被拒绝

## 1. 基本信息

- 用例编号：`0040`
- 用例标题：OSPF LFA 非法 fast-reroute 参数被拒绝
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
+--------+                   +--------+                   +--------+
|  DUTA  |--PortA <=> PortA--|  DUTB  |--PortB <=> PortB--|  DUTC  |
+--------+                   +--------+                   +--------+
```

| 链路 | 网段 | 端点地址 | 开销 |
| --- | --- | --- | --- |
| A-B | 10.0.12.0/24 | A=10.0.12.1，B=10.0.12.2 | 1 |
| B-C | 10.0.23.0/24 | B=10.0.23.1，C=10.0.23.2 | 1 |
| Loopback0 | 主机路由 | A=1.1.1.1/32，B=2.2.2.2/32，C=3.3.3.3/32 | 1 |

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
no shutdown
ip address 10.0.12.1/24
ip ospf network point-to-point
exit
interface loopback0
ip address 1.1.1.1/32
no shutdown
exit
router ospf
network 10.0.12.0/24 area 0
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
no shutdown
ip address 10.0.12.2/24
ip ospf network point-to-point
exit
interface PortB
no switchport
no shutdown
ip address 10.0.23.1/24
ip ospf network point-to-point
exit
interface loopback0
ip address 2.2.2.2/32
no shutdown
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
no shutdown
ip address 10.0.23.2/24
ip ospf network point-to-point
exit
interface loopback0
ip address 3.3.3.3/32
no shutdown
exit
router ospf
network 10.0.23.0/24 area 0
network 3.3.3.3/32 area 0
fast-reroute per-prefix enable
exit
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 邻居基线检查 | 邻居基线检查 | `show ip ospf neighbor` | DUTA 与 DUTB、DUTC 的邻居状态均为 `Full` |
| LFA 使能检查 | LFA 使能检查 | `show ip ospf fast-reroute per-prefix` | `Fast-reroute per-prefix : enabled` |
| 保护计数基线 | 保护计数基线 | `show ip ospf fast-reroute per-prefix` | `Protected by LFA` 等于 0 |
| 主路径基线 | 主路径基线 | `show ip ospf route` | `3.3.3.3/32` 的下一跳为 `10.0.12.2` |
| 连通性基线 | 连通性基线 | `ping 3.3.3.3` | `0% packet loss` |
| 注入 A-B 链路故障 | 注入 A-B 链路故障 | 见 4.3 | 目标前缀撤销，无 LFA 备份路径接管 |
| 恢复 A-B 链路 | 恢复 A-B 链路 | 见 4.4 | 路由与连通性恢复 |
| 恢复 | A-B 链路恢复 | DUTA `PortA` 执行 `no shutdown` | `3.3.3.3/32` 重新出现，下一跳为 `10.0.12.2`，连通性恢复 |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |
| 观测 | 观测与判定 | 按 4.4 执行 | 见 4.4 判据 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | `show ip ospf neighbor` | 故障前邻居为 `Full`；故障后邻居 `10.0.12.2` 中断；恢复后邻居重新为 `Full` |
| LFA 汇总面 | `show ip ospf fast-reroute per-prefix` | 故障前后 `Fast-reroute per-prefix : enabled`，`Protected by LFA` 始终等于 0 |
| 表项面 | `show ip ospf route` | 故障前和恢复后存在 `3.3.3.3/32`，下一跳为 `10.0.12.2`；故障期间前缀撤销 |
| 路由表面 | `show ip route 3.3.3.3` | 故障期间回显 `% Network not in table`；恢复后下一跳包含 `via 10.0.12.2` |
| 转发面 | `ping 3.3.3.3` | 故障前和恢复后 `0% packet loss`；故障期间目标前缀无路由，报文不可达 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

判定规则：

- 4.2 步骤 1 至 5 全部满足：邻居 `Full`，LFA 使能，`Protected by LFA` 等于 0，主路径下一跳为 `10.0.12.2`，`ping 3.3.3.3` 丢包率为 0%。
- 4.3 触发后：`show ip route 3.3.3.3` 回显 `% Network not in table`，`show ip ospf fast-reroute per-prefix` 的 `Protected by LFA` 等于 0。
- 4.4 恢复后：`show ip route 3.3.3.3` 下一跳包含 `via 10.0.12.2`，`ping 3.3.3.3` 丢包率为 0%。

## 5. 清理

DUTA/DUTB/DUTC 按各自接口和 Loopback 对称执行，以 DUTA 为例：

```text
configure terminal
no router ospf
interface PortA
no shutdown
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
| LFA 汇总面 | 见 4.4 判据 |  |  |  |
| 表项面 | 见 4.4 判据 |  |  |  |
| 路由表面 | 见 4.4 判据 |  |  |  |
| 转发面 | 见 4.4 判据 |  |  |  |
| 恢复 / 资源面 | 见 4.4 判据 |  |  |  |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0040` |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
