# 存在物理备份路径但开销不满足无环不等式时，LFA 保护前缀数为 0 且故障后依赖重收敛恢复

## 1. 基本信息

- 用例编号：`0050`
- 用例标题：存在物理备份路径但开销不满足无环不等式时，LFA 保护前缀数为 0 且故障后依赖重收敛恢复
- 所属特性 / 分组：`05-IP_ROUTE` / `OSPF配置` / `OSPF LFA`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 按实际执行环境填写；拓扑后端：能建立四设备环形拓扑 |
| 软件版本 | 接受本用例命令 |
| License | 无 |
| 端口数量 | 四台设备各 2 个三层接口 |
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
| A-B | 10.0.12.0/24 | A=10.0.12.1，B=10.0.12.2 | 1 / 1 |
| B-C | 10.0.23.0/24 | B=10.0.23.1，C=10.0.23.2 | 1 / 1 |
| C-D | 10.0.34.0/24 | C=10.0.34.1，D=10.0.34.2 | C 侧 1，D 侧 10 |
| D-A | 10.0.41.0/24 | D=10.0.41.1，A=10.0.41.2 | 1 / 1 |
| Loopback0 | 主机路由 | A=1.1.1.1/32，B=2.2.2.2/32，C=3.3.3.3/32，D=4.4.4.4/32 | 1 |

## 3. 预置条件

### 3.1 初始状态

- 初始状态：接口处于默认二层状态；OSPF 进程、Loopback、L3 地址、接口开销和 LFA 配置为空；拓扑后端已建立并启用四设备环形链路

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
interface PortD
no switchport
no shutdown
ip address 10.0.41.2/24
ip ospf network point-to-point
exit
interface loopback0
ip address 1.1.1.1/32
no shutdown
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
interface PortC
no switchport
no shutdown
ip address 10.0.34.1/24
ip ospf network point-to-point
exit
interface loopback0
ip address 3.3.3.3/32
no shutdown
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
no shutdown
ip address 10.0.34.2/24
ip ospf network point-to-point
ip ospf cost 10
exit
interface PortD
no switchport
no shutdown
ip address 10.0.41.1/24
ip ospf network point-to-point
exit
interface loopback0
ip address 4.4.4.4/32
no shutdown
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
| 邻居基线检查 | 邻居基线检查 | `show ip ospf neighbor` | 四台设备邻居均为 `Full` |
| A 的备份邻居检查 | A 的备份邻居检查 | DUTA `show ip ospf neighbor` | DUTA 看到 `2.2.2.2` 和 `4.4.4.4` 均为 `Full` |
| A 的主路径基线 | A 的主路径基线 | DUTA `show ip route 3.3.3.3` | 下一跳为 `10.0.12.2` |
| D 的回绕路径检查 | D 的回绕路径检查 | DUTD `show ip route 3.3.3.3` | 下一跳为 `10.0.41.2`，D 经 A 回绕 |
| LFA 计算基线 | LFA 计算基线 | `show ip ospf fast-reroute per-prefix` | `Calculation` 的 `runs` 大于 0 |
| LFA 使能检查 | LFA 使能检查 | `show ip ospf fast-reroute per-prefix` | `Fast-reroute per-prefix : enabled` |
| 区域内前缀基线 | 区域内前缀基线 | `show ip ospf fast-reroute per-prefix` | `LFA prefixes` 大于 0 |
| 保护计数基线 | 保护计数基线 | `show ip ospf fast-reroute per-prefix` | `Protected by LFA` 等于 0 |
| 主路径明细基线 | 主路径明细基线 | `show ip ospf route` | `3.3.3.3/32` 的下一跳为 `10.0.12.2` |
| 连通性基线 | 连通性基线 | `ping 3.3.3.3` | `0% packet loss` |
| 注入 A-B 链路故障 | 注入 A-B 链路故障 | 见 4.3 | 依赖 OSPF 重收敛切换到 A-D-C |
| 恢复 A-B 链路 | 恢复 A-B 链路 | 见 4.4 | 路由回切到 A-B-C，连通性恢复 |
| 恢复 | A-B 链路恢复 | DUTA `PortA` 执行 `no shutdown` | `3.3.3.3/32` 下一跳回到 `10.0.12.2`，`ping 3.3.3.3` 为 `0% packet loss` |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |
| 观测 | 观测与判定 | 按 4.4 执行 | 见 4.4 判据 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | `show ip ospf neighbor` | 四台设备邻居均为 `Full`；DUTA 同时看到 `2.2.2.2` 和 `4.4.4.4` |
| LFA 汇总面 | `show ip ospf fast-reroute per-prefix` | `Fast-reroute per-prefix : enabled`；`Calculation` 的 `runs` 大于 0；`LFA prefixes` 大于 0；`Protected by LFA` 等于 0 |
| 表项面 | `show ip ospf route`、`show ip route 3.3.3.3` | DUTA 主路径下一跳为 `10.0.12.2`；DUTD 到 `3.3.3.3` 的下一跳为 `10.0.41.2`，证明 D 的备份路径回绕到 A |
| 路由表面 | `show ip route 3.3.3.3` | 故障前 `10.0.12.2`；故障后切换为 `10.0.41.1`（A-D-C）；恢复后回到 `10.0.12.2` |
| 转发面 | `ping 3.3.3.3` | 基线、重收敛后、恢复后均为 `0% packet loss` |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

判定规则：

- 4.2 步骤 1 至 10 全部满足：邻居均为 `Full`，DUTA 看到 `2.2.2.2` 和 `4.4.4.4`，DUTA 主路径下一跳为 `10.0.12.2`，DUTD 到 `3.3.3.3` 的下一跳为 `10.0.41.2`，LFA `Calculation` 的 `runs` 大于 0，LFA 使能，`LFA prefixes` 大于 0，`Protected by LFA` 等于 0，`ping 3.3.3.3` 丢包率为 0%。
- 4.3 触发后：`show ip route 3.3.3.3` 下一跳切换为 `10.0.41.1`，`Protected by LFA` 保持为 0，收敛后 `ping 3.3.3.3` 丢包率为 0%。
- 4.4 恢复后：`show ip route 3.3.3.3` 下一跳回到 `10.0.12.2`，`ping 3.3.3.3` 丢包率为 0%。

## 5. 清理

DUTA/DUTB/DUTC/DUTD 按各自接口、开销和 Loopback 对称执行，以 DUTA 为例：

```text
configure terminal
no router ospf
interface PortA
no shutdown
no ip ospf network
no ip address
switchport
exit
interface PortD
no shutdown
no ip ospf network
no ip address
switchport
exit
no interface loopback0
end
```

DUTD 的 C-D 接口还需要执行 `no ip ospf cost`，恢复默认开销。

清理后检查：

```text
show running-config | include router ospf
show running-config | include fast-reroute
show running-config | include ip ospf cost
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
| `0050` |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
