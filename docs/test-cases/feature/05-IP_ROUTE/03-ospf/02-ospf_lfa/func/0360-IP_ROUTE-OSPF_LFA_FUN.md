# RFC 6571 Figure 1 原图中 S 到 D 的主路径故障后由 A 或 F 作为 LFA 恢复

## 1. 基本信息

- 用例编号：`0360`
- 用例标题：RFC 6571 Figure 1 原图中 S 到 D 的主路径故障后由 A 或 F 作为 LFA 恢复
- 所属特性 / 分组：`05-IP_ROUTE` / `OSPF配置` / `OSPF LFA`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 按实际执行环境填写；DUT 数量：9 台 |
| 软件版本 | 支持 `fast-reroute per-prefix enable` |
| License | 无 |
| 端口数量 | 每台设备 1～3 个三层接口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
+---------+                   +---------+                   +---------+
|  DUTB   |--PortA <=> PortA--|  DUTA   |--PortC <=> PortA--|  DUTF   |
+----+----+                   +----+----+                   +----+----+
     |                             |                             |
   PortB                         PortB                         PortB
     |                             |                             |
   PortA                         PortA                         PortC
     |                             |                             |
+----+----+                   +----+----+                   +----+----+
|  DUTC   |                   |  DUTD   |--PortB <=> PortA--|  DUTH   |
+----+----+                   +----+----+                   +----+----+
     |                             |                             |
   PortB                         PortC                         PortB
     |                             |                             |
   PortA                         PortA                         PortB
     |                             |                             |
+----+----+                   +----+----+                   +----+----+
|  DUTG   |                   |  DUTI   |                   |  DUTE   |
+----+----+                   +---------+                   +----+----+
     |                                                           |
   PortB                                                       PortA
     |                                                           |
     +-----------------------------------------------------------+
```

```text
|  DUTG   |                   |  DUTI   |                   |  DUTE   |
```
| 链路 | 网段 | 端点地址 | 开销 |
| --- | --- | --- | --- |
| S-A | 10.1.2.0/24 | S=10.1.2.1，A=10.1.2.2 | 7 |
| S-C | 10.1.4.0/24 | S=10.1.4.1，C=10.1.4.2 | 10 |
| S-F | 10.1.6.0/24 | S=10.1.6.1，F=10.1.6.2 | 5 |
| A-B | 10.2.3.0/24 | A=10.2.3.1，B=10.2.3.2 | 7 |
| B-G | 10.3.7.0/24 | B=10.3.7.1，G=10.3.7.2 | 1 |
| C-H | 10.4.8.0/24 | C=10.4.8.1，H=10.4.8.2 | 1 |
| C-E | 10.4.9.0/24 | C=10.4.9.1，E=10.4.9.2 | 6 |
| D-G | 10.5.7.0/24 | D=10.5.7.1，G=10.5.7.2 | 10 |
| D-H | 10.5.8.0/24 | D=10.5.8.1，H=10.5.8.2 | 10 |
| H-F | 10.8.6.0/24 | H=10.8.6.1，F=10.8.6.2 | 10 |
| Loopback0 | 主机路由 | 10.255.0.1/32 ～ 10.255.0.9/32 | 1 |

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
ip ospf cost 7
exit
interface PortB
no switchport
ip address 10.1.4.1/24
ip ospf network point-to-point
ip ospf cost 10
exit
interface PortC
no switchport
ip address 10.1.6.1/24
ip ospf network point-to-point
ip ospf cost 5
exit
interface loopback0
ip address 10.255.0.1/32
exit
router ospf
router-id 10.255.0.1
network 10.1.2.0/24 area 0
network 10.1.4.0/24 area 0
network 10.1.6.0/24 area 0
network 10.255.0.1/32 area 0
exit
end
```

DUTB～DUTI 按第 2 节地址与开销配置。DUTA～DUTI 分别在各自 `router ospf` 视图使能 `fast-reroute per-prefix enable`。全部邻居 `Full` 后，等待保护表刷新，再执行 4.2 基线检查。

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 检查邻居 | 检查邻居 | `show ip ospf neighbor` | 所有直连邻居均为 `Full`；S 的邻居 `10.255.0.2`、`10.255.0.4`、`10.255.0.6` 均为 `Full` |
| 检查 LFA 状态 | 检查 LFA 状态 | `show ip ospf fast-reroute per-prefix`（DUTA） | `Fast-reroute per-prefix : enabled`，`Calculation` 的 `runs` 大于 0，`Protected by LFA` 大于 0 |
| 检查 S 到 D 的主路径 | 检查 S 到 D 的主路径 | `show ip route 10.255.0.5` | 下一跳为 `10.1.4.2`（经 C） |
| 检查基线连通性 | 检查基线连通性 | `ping 10.255.0.5` | `0% packet loss` |
| 恢复 | 链路恢复 | DUTA 的 `PortB` 执行 `no shutdown` | S-C 邻居重新为 `Full` |
| 恢复 | 主路径回切 | `show ip route 10.255.0.5` | 下一跳回到 `10.1.4.2` |
| 恢复 | 保护恢复 | `show ip ospf fast-reroute per-prefix` | `Protected by LFA` 大于 0 |
| 恢复 | 恢复后连通性 | `ping 10.255.0.5` | `0% packet loss` |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |
| 观测 | 观测与判定 | 按 4.4 执行 | 见 4.4 判据 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | `show ip ospf neighbor` | 故障前所有直连邻居 `Full`；恢复后 S-C 邻居重新 `Full` |
| 表项面 | `show ip route 10.255.0.5` | 主路径经 C；故障后改经 A 或 F；恢复后回到经 C |
| 保护表面 | `show ip ospf fast-reroute per-prefix`（DUTA） | `Calculation` 的 `runs` 大于 0；`Protected by LFA` 故障前和恢复后均大于 0 |
| 转发面 | `ping 10.255.0.5`、`ping 10.255.0.9` | 故障前、故障期间和恢复后均为 `0% packet loss` |
| 恢复 / 资源面 | `show ip ospf neighbor`、`show ip route` | 恢复后邻居、主路径和保护计数回到基线 |

判定规则：

- 4.2 步骤 1 至 4：所有直连邻居为 `Full`；`Fast-reroute per-prefix : enabled`，`Calculation` 的 `runs` 大于 0 且 `Protected by LFA` 大于 0；`10.255.0.5` 的下一跳为 `10.1.4.2`；`ping 10.255.0.5` 为 `0% packet loss`。
- 4.3 步骤 1 至 3：`10.255.0.5` 的下一跳切换为 `10.1.2.2` 或 `10.1.6.2`；`ping 10.255.0.5`、`ping 10.255.0.9` 均为 `0% packet loss`。
- 4.4 步骤 1 至 4：`10.255.0.5` 的下一跳回到 `10.1.4.2`；`Protected by LFA` 大于 0；`ping 10.255.0.5` 为 `0% packet loss`。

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
| 表项面 | 见 4.4 判据 |  |  |  |
| 保护表面 | 见 4.4 判据 |  |  |  |
| 转发面 | 见 4.4 判据 |  |  |  |
| 恢复 / 资源面 | 见 4.4 判据 |  |  |  |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0360` |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
