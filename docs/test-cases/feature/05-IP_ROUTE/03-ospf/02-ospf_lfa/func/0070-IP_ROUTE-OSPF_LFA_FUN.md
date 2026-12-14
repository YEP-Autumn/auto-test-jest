# 链路开销变化触发 OSPF 重新计算后，LFA 保护状态保持可用

## 1. 基本信息

- 用例编号：`0070`
- 用例标题：链路开销变化触发 OSPF 重新计算后，LFA 保护状态保持可用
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
| 基线 | 基线检查 | 四台 DUT 执行 `show ip ospf neighbor`；DUTA 执行 `show ip ospf route`、`show ip ospf fast-reroute per-prefix` | 邻居 `Full`；`3.3.3.3/32` 下一跳为 `10.0.12.2`；`Protected by LFA` 大于或等于 1 |
| 开销变更 | 开销变更 | DUTA `PortA` 配置 `ip ospf cost 100` | OSPF 重新计算，主路径切换为 A-D-C |
| 等待切换 | 等待切换 | DUTA 执行 `show ip route 3.3.3.3` | 主下一跳包含 `10.0.41.1, via`，并出现 `repair path: 10.0.12.2 via` |
| LFA 复核 | LFA 复核 | DUTA 执行 `show ip ospf fast-reroute per-prefix` | `Protected by LFA` 大于或等于 1 |
| 转发检查 | 转发检查 | DUTA 执行 `ping 3.3.3.3` | `0% packet loss` |
| 开销恢复 | 开销恢复 | DUTA `PortA` 配置 `ip ospf cost 1` | 主路径回到 A-B-C |
| 回切检查 | 回切检查 | DUTA 执行 `show ip route 3.3.3.3` | 主下一跳包含 `10.0.12.2, via`，并出现 `repair path: 10.0.41.1 via` |
| 恢复 | 开销恢复 | DUTA `PortA` 配置 `ip ospf cost 1` | 主路径回到 A-B-C |
| 恢复 | 路由回切 | DUTA 执行 `show ip route 3.3.3.3` | 主下一跳为 `10.0.12.2, via`，`repair path: 10.0.41.1 via` |
| 恢复 | LFA 复核 | DUTA 执行 `show ip ospf fast-reroute per-prefix` | `Protected by LFA` 大于或等于 1 |
| 恢复 | 连通性 | DUTA 执行 `ping 3.3.3.3` | `0% packet loss` |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |
| 观测 | 观测与判定 | 按 4.4 执行 | 见 4.4 判据 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | 四台 DUT 执行 `show ip ospf neighbor` | 直连邻居均为 `Full` |
| 表项面 | DUTA 执行 `show ip route 3.3.3.3`、`show ip ospf route` | 基线主下一跳 `10.0.12.2`；开销变更后 `10.0.41.1` 且 repair path 为 `10.0.12.2`；恢复后回到 `10.0.12.2`，repair path 为 `10.0.41.1` |
| 计数 / 告警面 | DUTA 执行 `show ip ospf fast-reroute per-prefix` | `Protected by LFA` 大于或等于 1 |
| 转发面 | DUTA 执行 `ping 3.3.3.3` | 丢包率 = 0% |
| 恢复 / 资源面 | 开销恢复后的路由与 LFA 回显 | 主路径回到 A-B-C，`Protected by LFA` 大于或等于 1 |

判定规则：

- 步骤 1：四台 DUT 的 `show ip ospf neighbor` 均包含 `Full`；DUTA 的 `show ip ospf route` 中 `3.3.3.3/32` 下一跳为 `via 10.0.12.2`；`Protected by LFA` 大于或等于 1。
- 步骤 2：DUTA `PortA` 开销改为 100 后，`show ip route 3.3.3.3` 的主下一跳为 `10.0.41.1, via`，且存在 `repair path: 10.0.12.2 via`；`show ip ospf route` 中 `3.3.3.3/32` 下一跳为 `via 10.0.41.1`。
- 步骤 3：`show ip ospf fast-reroute per-prefix` 的 `Protected by LFA` 大于或等于 1。
- 步骤 4：`ping 3.3.3.3` 丢包率 = 0%。
- 步骤 5：恢复开销 1 后，主下一跳回到 `10.0.12.2, via`，`repair path` 回到 `10.0.41.1 via`，`Protected by LFA` 大于或等于 1，`ping 3.3.3.3` 丢包率 = 0%。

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
| 表项面 | 见 4.4 判据 |  |  |  |
| 计数 / 告警面 | 见 4.4 判据 |  |  |  |
| 转发面 | 见 4.4 判据 |  |  |  |
| 恢复 / 资源面 | 见 4.4 判据 |  |  |  |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0070` |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
