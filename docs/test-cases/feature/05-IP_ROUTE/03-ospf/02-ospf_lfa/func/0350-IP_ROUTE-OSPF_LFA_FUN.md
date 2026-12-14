# RFC 6571 Full Mesh 拓扑中所有目的前缀均有 LFA，单链路故障后仍可达

## 1. 基本信息

- 用例编号：`0350`
- 用例标题：RFC 6571 Full Mesh 拓扑中所有目的前缀均有 LFA，单链路故障后仍可达
- 所属特性 / 分组：`05-IP_ROUTE` / `OSPF配置` / `OSPF LFA`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 按实际执行环境填写；拓扑后端：四设备全互联拓扑可建立 |
| 软件版本 | 支持 `fast-reroute per-prefix enable` |
| License | 无 |
| 端口数量 | 每台设备 3 个三层接口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
                                   +--------+
       +-------------------PortB---|  DUTB  |--PortC----------+
       |                           +----+---+                 |
       |                                |                     |
       |                              PortA                   |
       |                                |                     |
       |                              PortA                   |
       |                                |                     |
       |                           +----+---+                 |
       |     +-------------PortB---|  DUTA  |--PortC----+     |
       |     |                     +--------+           |     |
       |     |                                          |     |
       |     |                                          |     |
     PortA PortA                                      PortB PortB
       |     |                                          |     |
       |     |                                          |     |
     +-+-----+-+                                      +-+-----+-+
     |  DUTC   |-----------PortC <=> PortC------------|  DUTD   |
     +---------+                                      +---------+
```

```text
       |                              PortA                   |
       |                              PortA                   |
```
| 链路 | 网段 | 端点地址 | 开销 |
| --- | --- | --- | --- |
| A-B | 10.0.12.0/24 | A=10.0.12.1，B=10.0.12.2 | 1 |
| A-C | 10.0.13.0/24 | A=10.0.13.1，C=10.0.13.2 | 1 |
| A-D | 10.0.14.0/24 | A=10.0.14.1，D=10.0.14.2 | 1 |
| B-C | 10.0.23.0/24 | B=10.0.23.1，C=10.0.23.2 | 1 |
| B-D | 10.0.24.0/24 | B=10.0.24.1，D=10.0.24.2 | 1 |
| C-D | 10.0.34.0/24 | C=10.0.34.1，D=10.0.34.2 | 1 |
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
interface PortB
no switchport
ip address 10.0.13.1/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface PortC
no switchport
ip address 10.0.14.1/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface loopback0
ip address 1.1.1.1/32
exit
router ospf
network 10.0.12.0/24 area 0
network 10.0.13.0/24 area 0
network 10.0.14.0/24 area 0
network 1.1.1.1/32 area 0
exit
end
```

DUTB、DUTC、DUTD 按第 2 节地址与开销对称配置。DUTA 及 DUTB、DUTC、DUTD 分别在各自 `router ospf` 视图使能 `fast-reroute per-prefix enable`。全部邻居 `Full` 后，等待保护表刷新，再执行 4.2 基线检查。

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 检查邻居 | 检查邻居 | `show ip ospf neighbor` | 每台设备 3 个邻居均为 `Full` |
| 检查 LFA 状态 | 检查 LFA 状态 | `show ip ospf fast-reroute per-prefix`（DUTA） | `Fast-reroute per-prefix : enabled`，`LFA prefixes` 大于 0，`Protected by LFA` 等于 `LFA prefixes` |
| 检查主路径 | 检查主路径 | `show ip ospf route`、`show ip route` | `2.2.2.2/32` 经 `10.0.12.2`；`3.3.3.3/32` 经 `10.0.13.2`；`4.4.4.4/32` 经 `10.0.14.2` |
| 检查基线连通性 | 检查基线连通性 | `ping 2.2.2.2`、`ping 3.3.3.3`、`ping 4.4.4.4` | 均为 `0% packet loss` |
| 恢复 | 链路恢复 | DUTA 的 `PortB` 执行 `no shutdown` | A-C 邻居重新为 `Full` |
| 恢复 | 主路径回切 | `show ip route 3.3.3.3`、`show ip ospf route` | 下一跳回到 `10.0.13.2`，`3.3.3.3/32` 经 A-C 到达 |
| 恢复 | 保护恢复 | `show ip ospf fast-reroute per-prefix` | `Protected by LFA` 大于 0 |
| 恢复 | 恢复后连通性 | `ping 3.3.3.3` | `0% packet loss` |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |
| 观测 | 观测与判定 | 按 4.4 执行 | 见 4.4 判据 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | `show ip ospf neighbor` | 故障前 3 个邻居均为 `Full`；恢复后 A-C 邻居重新为 `Full` |
| 表项面 | `show ip ospf route` | A 到 B、C、D 的 OSPF 路由存在；故障后 C 的前缀改经 B 或 D |
| 保护表面 | `show ip ospf fast-reroute per-prefix`（DUTA） | `Fast-reroute per-prefix : enabled`；故障前 `Protected by LFA` 等于 `LFA prefixes`，恢复后 `Protected by LFA` 大于 0 |
| 转发面 | `show ip route`、`ping` | 故障前后 `show ip route 3.3.3.3` 均有有效下一跳；3 个 ping 均为 `0% packet loss` |
| 恢复 / 资源面 | `show ip ospf neighbor`、`show ip route` | 恢复后邻居、主路径和保护计数回到基线 |

判定规则：

- 4.2 步骤 1 至 4：每台设备 3 个邻居均为 `Full`；`Fast-reroute per-prefix : enabled`，`LFA prefixes` 大于 0 且 `Protected by LFA` 等于 `LFA prefixes`；A 到 B、C、D 的下一跳分别为 `10.0.12.2`、`10.0.13.2`、`10.0.14.2`；3 个 ping 均为 `0% packet loss`。
- 4.3 步骤 1 至 3：`3.3.3.3/32` 的下一跳切换为 `10.0.12.2` 或 `10.0.14.2`；故障期间 3 个 ping 均为 `0% packet loss`。
- 4.4 步骤 1 至 4：`3.3.3.3/32` 的下一跳回到 `10.0.13.2`；`Protected by LFA` 大于 0；`ping 3.3.3.3` 为 `0% packet loss`。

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
interface PortC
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
| `0350` |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
