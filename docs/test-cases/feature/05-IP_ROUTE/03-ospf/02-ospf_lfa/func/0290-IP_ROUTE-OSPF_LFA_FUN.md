# OSPF LFA tie-break 的 interface-disjoint 与 broadcast-interface-disjoint 按 index 优先级在独立接口和广播域备份间切换

## 1. 基本信息

- 用例编号：`0290`
- 用例标题：OSPF LFA tie-break 的 interface-disjoint 与 broadcast-interface-disjoint 按 index 优先级在独立接口和广播域备份间切换
- 所属特性 / 分组：`05-IP_ROUTE` / `03-ospf` / `02-ospf_lfa`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default`；支持本用例所需端口与特性 |
| 软件版本 | 支持 `fast-reroute per-prefix enable` 与 `fast-reroute per-prefix tie-break interface-disjoint`/`broadcast-interface-disjoint` 命令 |
| License | 无 |
| 端口数量 | 6 台 DUT，DUTA、DUTB、DUTC、DUTD、DUTF 各 2~3 个三层接口，DUTE 3 个二层接口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
         +---------------------------------------------------+
         |                       DUTE                      |
         |                    L2 switch                    |
         +-----+-------------------+-------------------+---+
               |                   |                   |
             PortA               PortB               PortC
               |                   |                   |
             PortA               PortA               PortA
               |                   |                   |
           +---+----+          +---+----+          +---+----+
           |  DUTA  |          |  DUTB  |          |  DUTC  |
           +---+----+          +---+----+          +---+----+
               |                 |     |               |
             PortB             PortC PortB          PortB
               |                 |     |               |
             PortA               |     |             PortB
               |                 |     |               |
           +---+----+            |     |               |
           |  DUTF  |            |     |               |
           |  PortB |<-----------+     |               |
           +--------+                  |               |
                                       |               |
                                     PortA           PortB
                                       |               |
                                   +---+---------------+---+
                                   |          DUTD         |
                                   +-----------------------+
```

| 设备 | 接口 | 对端设备 | 对端接口 |
| --- | --- | --- | --- |
| DUTA | PortA | DUTE | PortA |
| DUTB | PortA | DUTE | PortB |
| DUTC | PortA | DUTE | PortC |
| DUTA | PortB | DUTF | PortA |
| DUTF | PortB | DUTB | PortC |
| DUTD | PortA | DUTB | PortB |
| DUTD | PortB | DUTC | PortB |

DUTA、DUTB、DUTC 通过 DUTE 的 VLAN 2 处于同一广播域。DUTA 到 DUTD loopback（4.4.4.4/32）的主下一跳为 DUTB（10.0.1.2），存在两个候选 LFA：

- DUTC（10.0.1.3）：广播域内邻居，备份路径与主路径共用 DUTA PortA，绕开主下一跳 DUTB，满足 `node-protecting` 与 `downstream`，但不满足 `interface-disjoint` 与 `broadcast-interface-disjoint`；
- DUTF（10.0.4.2）：经 DUTA PortB 的独立三层接口转发，满足 `interface-disjoint` 与 `broadcast-interface-disjoint`，但其到目的最短路径经过主下一跳 DUTB 且开销不低于 DUTA 到目的开销，不满足 `node-protecting` 与 `downstream`。

## 3. 预置条件

### 3.1 初始状态

- 初始状态：DUT 接口处于默认二层状态；本用例涉及的 VLAN、VRF、协议进程、静态路由、ACL、QoS 对象及隧道均为空；测试仪端口（无）已按第 2 章拓扑连接；设备可通过管理网或带内口登录并进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
interface PortA
no switchport
ip address 10.0.1.1/24
ip ospf network broadcast
ip ospf cost 2
ip ospf priority 1
exit
interface PortB
no switchport
ip address 10.0.4.1/24
ip ospf network point-to-point
ip ospf cost 3
exit
interface loopback0
ip address 1.1.1.1/32
exit
router ospf
router-id 1.1.1.1
network 10.0.0.0/8 area 0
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
ip address 10.0.1.2/24
ip ospf network broadcast
ip ospf cost 1
ip ospf priority 100
exit
interface PortB
no switchport
ip address 10.0.2.1/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface PortC
no switchport
ip address 10.0.6.1/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface loopback0
ip address 2.2.2.2/32
exit
router ospf
router-id 2.2.2.2
network 10.0.0.0/8 area 0
network 2.2.2.2/32 area 0
fast-reroute per-prefix enable
exit
end
```

DUTC：

```text
configure terminal
interface PortA
no switchport
ip address 10.0.1.3/24
ip ospf network broadcast
ip ospf cost 3
ip ospf priority 50
exit
interface PortB
no switchport
ip address 10.0.3.1/24
ip ospf network point-to-point
ip ospf cost 2
exit
interface loopback0
ip address 3.3.3.3/32
exit
router ospf
router-id 3.3.3.3
network 10.0.0.0/8 area 0
network 3.3.3.3/32 area 0
fast-reroute per-prefix enable
exit
end
```

DUTD：

```text
configure terminal
interface PortA
no switchport
ip address 10.0.2.2/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface PortB
no switchport
ip address 10.0.3.2/24
ip ospf network point-to-point
ip ospf cost 2
exit
interface loopback0
ip address 4.4.4.4/32
exit
router ospf
router-id 4.4.4.4
network 10.0.0.0/8 area 0
network 4.4.4.4/32 area 0
fast-reroute per-prefix enable
exit
end
```

DUTF：

```text
configure terminal
interface PortA
no switchport
ip address 10.0.4.2/24
ip ospf network point-to-point
ip ospf cost 3
exit
interface PortB
no switchport
ip address 10.0.6.2/24
ip ospf network point-to-point
ip ospf cost 2
exit
interface loopback0
ip address 6.6.6.6/32
exit
router ospf
router-id 6.6.6.6
network 10.0.0.0/8 area 0
network 6.6.6.6/32 area 0
fast-reroute per-prefix enable
exit
end
```

DUTE：

```text
configure terminal
vlan database
vlan 2
exit
interface PortA
switchport mode access
switchport access vlan 2
no shutdown
exit
interface PortB
switchport mode access
switchport access vlan 2
no shutdown
exit
interface PortC
switchport mode access
switchport access vlan 2
no shutdown
exit
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 下发初始配置 | 按 4.1 在 DUTA、DUTB、DUTC、DUTD、DUTF、DUTE 下发配置 | 所有配置命令均被接受，无错误回显 |
| 基线 | 等待邻居就绪 | DUTA 执行 `show ip ospf neighbor`；DUTA 与 DUTB、DUTC、DUTF 邻居为；`Full`；其余 DUT 执行 `show ip ospf neighbor`；均包含；`Full` | 120s 内满足邻居 Full 判据 |
| 基线 | 等待主路径与默认备份就绪 | DUTA：`show ip route 4.4.4.4` | 120s 内回显包含 `10.0.1.2,`、`via` 与 `repair path: 10.0.1.3 via` |
| 观测 | 校验默认优先级选路 | DUTA：`show ip route 4.4.4.4`；`show ip ospf fast-reroute per-prefix` | 备份下一跳为 `10.0.1.3`（广播域同接口候选 DUTC），`4.4.4.4/32` 表项类型为 `node`、Backup nbr 为 `10.0.1.3` |
| 观测 | 配置并校验 interface-disjoint index 10 | DUTA：`fast-reroute per-prefix tie-break interface-disjoint index 10` | 命令被接受；备份下一跳切换为 `10.0.4.2`（独立接口候选 DUTF），表项类型为 `link`，回显不包含 `repair path: 10.0.1.3 via` |
| 观测 | 配置并校验 broadcast-interface-disjoint index 10 | DUTA：`fast-reroute per-prefix tie-break broadcast-interface-disjoint index 10` | 命令被接受；备份下一跳切换为 `10.0.4.2`，表项类型为 `link` |
| 观测 | 校验 index 优先级 1 | DUTA：`fast-reroute per-prefix tie-break node-protecting index 10`；`fast-reroute per-prefix tie-break interface-disjoint index 20` | 命令均被接受；`node-protecting` 的 index 更小，备份下一跳为 `10.0.1.3`，表项类型为 `node` |
| 观测 | 校验 index 优先级 2 | DUTA：`fast-reroute per-prefix tie-break interface-disjoint index 10`；`fast-reroute per-prefix tie-break node-protecting index 20` | 命令均被接受；`interface-disjoint` 的 index 更小，备份下一跳为 `10.0.4.2`，表项类型为 `link` |
| 观测 | 校验 index 优先级 3 | DUTA：`fast-reroute per-prefix tie-break node-protecting index 10`；`fast-reroute per-prefix tie-break broadcast-interface-disjoint index 20` | 命令均被接受；`node-protecting` 的 index 更小，备份下一跳为 `10.0.1.3`，表项类型为 `node` |
| 观测 | 校验 index 优先级 4 | DUTA：`fast-reroute per-prefix tie-break broadcast-interface-disjoint index 10`；`fast-reroute per-prefix tie-break node-protecting index 20` | 命令均被接受；`broadcast-interface-disjoint` 的 index 更小，备份下一跳为 `10.0.4.2`，表项类型为 `link` |
| 观测 | 测 node-protecting 默认 index 上边界 | DUTA：`fast-reroute per-prefix tie-break interface-disjoint index 29` | 命令被接受；备份切换为 `10.0.4.2`（link），说明 `interface-disjoint` 29 高于 `node-protecting` 默认优先级 |
| 观测 | 测 node-protecting 默认 index 下边界 | DUTA：`fast-reroute per-prefix tie-break interface-disjoint index 31` | 命令被接受；备份为 `10.0.1.3`（node），结合上一步说明 `node-protecting` 默认 index 为 30 |
| 观测 | 测 interface-disjoint 默认 index 上边界 | DUTA：`fast-reroute per-prefix tie-break broadcast-interface-disjoint index 255`；`fast-reroute per-prefix tie-break node-protecting index 59` | 命令均被接受；备份为 `10.0.1.3`（node），说明 `node-protecting` 59 高于 `interface-disjoint` 默认优先级 |
| 观测 | 测 interface-disjoint 默认 index 下边界 | DUTA：`fast-reroute per-prefix tie-break broadcast-interface-disjoint index 255`；`fast-reroute per-prefix tie-break node-protecting index 61` | 命令均被接受；备份切换为 `10.0.4.2`（link），结合上一步说明 `interface-disjoint` 默认 index 为 60 |
| 观测 | 测 broadcast-interface-disjoint 默认 index 上边界 | DUTA：`fast-reroute per-prefix tie-break interface-disjoint index 255`；`fast-reroute per-prefix tie-break node-protecting index 69` | 命令均被接受；备份为 `10.0.1.3`（node），说明 `node-protecting` 69 高于 `broadcast-interface-disjoint` 默认优先级 |
| 观测 | 测 broadcast-interface-disjoint 默认 index 下边界 | DUTA：`fast-reroute per-prefix tie-break interface-disjoint index 255`；`fast-reroute per-prefix tie-break node-protecting index 71` | 命令均被接受；备份切换为 `10.0.4.2`（link），结合上一步说明 `broadcast-interface-disjoint` 默认 index 为 70 |
| 观测 | 默认 broadcast-interface-disjoint 高于 downstream | DUTA：`fast-reroute per-prefix tie-break node-protecting index 255`；`fast-reroute per-prefix tie-break interface-disjoint index 255` | 命令均被接受；仅比较 broadcast-interface-disjoint 默认 70 与 downstream 默认 90 时选择 DUTF `10.0.4.2`（link） |
| 观测 | 修改 downstream-path 后越过 broadcast-interface-disjoint | DUTA：在上述命令基础上增加；`fast-reroute per-prefix tie-break downstream-path index 50` | 命令被接受；downstream-path 50 低于 broadcast-interface-disjoint 默认 70，备份切换为 DUTC `10.0.1.3`（node） |
| 观测 | 默认 interface-disjoint 高于 downstream | DUTA：`fast-reroute per-prefix tie-break node-protecting index 255`；`fast-reroute per-prefix tie-break broadcast-interface-disjoint index 255` | 命令均被接受；仅比较 interface-disjoint 默认 60 与 downstream 默认 90 时选择 DUTF `10.0.4.2`（link） |
| 观测 | 修改 interface-disjoint 后低于 downstream | DUTA：在上述命令基础上增加；`fast-reroute per-prefix tie-break interface-disjoint index 100` | 命令被接受；interface-disjoint 100 高于 downstream 默认 90，备份切换为 DUTC `10.0.1.3`（node） |
| 恢复 | 清除 tie-break 配置 | DUTA：`no fast-reroute per-prefix tie-break` | 命令被接受；备份下一跳恢复为默认 `10.0.1.3`，表项类型为 `node` |
| 基线 | 校验转发面 | DUTA：`ping 4.4.4.4`；`show ip route 4.4.4.4` | 60s 内回显包含 `0% packet loss`；路由包含 `* 10.0.1.2,`、`via` 与 `repair path: 10.0.1.3 via` |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | DUTA：`show ip ospf fast-reroute per-prefix` | 4.4.4.4/32 的 Type 与 Backup nbr 在默认配置及 4.2 中各 index 组合下符合预期：默认与 `node-protecting` 优先级高时为 `node`/`10.0.1.3`，`interface-disjoint`/`broadcast-interface-disjoint` 优先级高时为 `link`/`10.0.4.2`；清除配置后恢复默认 |
| 表项面 | DUTA：`show ip route 4.4.4.4` | 主下一跳始终为 `10.0.1.2`；`repair path:` 下一跳在 `10.0.1.3` 与 `10.0.4.2` 间按 tie-break 配置切换；清除配置后恢复为 `10.0.1.3` |
| 协议状态面 | DUTA：tie-break 配置命令回显 | 命令均被接受，回显不包含 `% Invalid input`、`% Incomplete command`、`% OSPF unknown error`、`Protocol daemon is not running` 与 `Cannot get reply from protocol daemon` |
| 转发面 | DUTA：`ping 4.4.4.4` | 60s 内回显包含 `0% packet loss` |
| 恢复 / 资源面 | 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显不包含 `router ospf` 与本用例新增的 VLAN、tie-break 配置（残留对象数 = 0） |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

DUTA：

```text
configure terminal
no router ospf
interface PortA
no shutdown
no ip ospf cost
no ip ospf priority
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

DUTB：

```text
configure terminal
no router ospf
interface PortA
no shutdown
no ip ospf cost
no ip ospf priority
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

DUTC：

```text
configure terminal
no router ospf
interface PortA
no shutdown
no ip ospf cost
no ip ospf priority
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

DUTD：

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

DUTF：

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

DUTE：

```text
configure terminal
vlan database
no vlan 2
exit
interface PortA
no switchport access vlan
switchport mode access
no shutdown
exit
interface PortB
no switchport access vlan
switchport mode access
no shutdown
exit
interface PortC
no switchport access vlan
switchport mode access
no shutdown
end
```

清理后检查：

- 在 DUTA、DUTB、DUTC、DUTD、DUTF、DUTE 执行 `show running-config`，确认 4.1 与 4.2 中新增的配置对象均已删除，残留对象数 = 0。
- 清理命令返回成功，无 `% Invalid input`、`% Incomplete command` 等错误回显。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 步骤：基线 / 下发初始配置 | 所有配置命令均被接受，无错误回显 |  |  |  |
| 步骤：基线 / 等待邻居就绪 | 120s 内邻居均为 `Full` |  |  |  |
| 步骤：基线 / 等待主路径与默认备份就绪 | 回显包含 `10.0.1.2,`、`via` 与 `repair path: 10.0.1.3 via` |  |  |  |
| 步骤：观测 / 校验默认优先级选路 | 备份为 `10.0.1.3`，类型为 `node` |  |  |  |
| 步骤：观测 / 配置并校验 interface-disjoint index 10 | 备份切换为 `10.0.4.2`，类型为 `link` |  |  |  |
| 步骤：观测 / 配置并校验 broadcast-interface-disjoint index 10 | 备份切换为 `10.0.4.2`，类型为 `link` |  |  |  |
| 步骤：观测 / 校验 index 优先级 1 | `node-protecting` index 更小时备份为 `10.0.1.3` |  |  |  |
| 步骤：观测 / 校验 index 优先级 2 | `interface-disjoint` index 更小时备份为 `10.0.4.2` |  |  |  |
| 步骤：观测 / 校验 index 优先级 3 | `node-protecting` index 更小时备份为 `10.0.1.3` |  |  |  |
| 步骤：观测 / 校验 index 优先级 4 | `broadcast-interface-disjoint` index 更小时备份为 `10.0.4.2` |  |  |  |
| 步骤：观测 / 测 node-protecting 默认 index 上边界 | 备份为 `10.0.4.2`（link） |  |  |  |
| 步骤：观测 / 测 node-protecting 默认 index 下边界 | 备份为 `10.0.1.3`（node） |  |  |  |
| 步骤：观测 / 测 interface-disjoint 默认 index 上边界 | 备份为 `10.0.1.3`（node） |  |  |  |
| 步骤：观测 / 测 interface-disjoint 默认 index 下边界 | 备份为 `10.0.4.2`（link） |  |  |  |
| 步骤：观测 / 测 broadcast-interface-disjoint 默认 index 上边界 | 备份为 `10.0.1.3`（node） |  |  |  |
| 步骤：观测 / 测 broadcast-interface-disjoint 默认 index 下边界 | 备份为 `10.0.4.2`（link） |  |  |  |
| 步骤：观测 / 默认 broadcast-interface-disjoint 高于 downstream | 备份为 `10.0.4.2`（link） |  |  |  |
| 步骤：观测 / 修改 downstream-path 后越过 broadcast-interface-disjoint | 备份为 `10.0.1.3`（node） |  |  |  |
| 步骤：观测 / 默认 interface-disjoint 高于 downstream | 备份为 `10.0.4.2`（link） |  |  |  |
| 步骤：观测 / 修改 interface-disjoint 后低于 downstream | 备份为 `10.0.1.3`（node） |  |  |  |
| 步骤：恢复 / 清除 tie-break 配置 | 恢复默认备份 `10.0.1.3`，类型为 `node` |  |  |  |
| 步骤：基线 / 校验转发面 | `ping 4.4.4.4` 回显 `0% packet loss`；路由主备下一跳正确 |  |  |  |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 观测：协议状态面 / DUTA：`show ip ospf fast-reroute per-prefix` | LFA 类型与备份下一跳随 tie-break 配置切换并在清除后恢复默认 |  |  |  |
| 观测：表项面 / DUTA：`show ip route 4.4.4.4` | 主下一跳保持 `10.0.1.2`，`repair path:` 在 `10.0.1.3` 与 `10.0.4.2` 间切换 |  |  |  |
| 观测：协议状态面 / DUTA：tie-break 命令回显 | 命令均被接受，无错误与守护进程异常回显 |  |  |  |
| 观测：转发面 / DUTA：`ping 4.4.4.4` | 60s 内回显包含 `0% packet loss` |  |  |  |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
