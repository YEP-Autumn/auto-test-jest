# OSPF LFA tie-break 按类型与 index 选择备份下一跳，required 过滤候选并支持恢复

## 1. 基本信息

- 用例编号：`0280`
- 用例标题：OSPF LFA tie-break 按类型与 index 选择备份下一跳，required 过滤候选并支持恢复
- 所属特性 / 分组：`05-IP_ROUTE` / `03-ospf` / `02-ospf_lfa`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default`；支持本用例所需端口与特性 |
| 软件版本 | 支持 `fast-reroute per-prefix enable` 与 `fast-reroute per-prefix tie-break` 命令 |
| License | 无 |
| 端口数量 | 5 台 DUT，DUTA 3 个三层接口，DUTB 3 个三层接口，其余 DUT 各 2 个三层接口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
                              +--------+                   +--------+
    +------------ <=> PortC--|  DUTB  |--PortB <=> PortA--|  DUTC  |
    |                        +---+----+                   +---+----+
    |                            |                            |
    |                          PortA                        PortB
    |                            |                            |
  PortB                        PortA                        PortB
    |                            |                            |
+---+----+                   +---+----+                   +---+----+
|  DUTD  |--PortA <=> PortB--|  DUTA  |--PortC <=> PortA--|  DUTE  |
+--------+                   +---+----+                   +--------+
```

| 设备 | 接口 | 对端设备 | 对端接口 |
| --- | --- | --- | --- |
| DUTA | PortA | DUTB | PortA |
| DUTA | PortB | DUTD | PortA |
| DUTA | PortC | DUTE | PortA |
| DUTB | PortB | DUTC | PortA |
| DUTB | PortC | DUTD | PortB |
| DUTE | PortB | DUTC | PortB |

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
ip address 10.0.12.1/24
ip ospf network point-to-point
ip ospf cost 3
exit
interface PortB
no switchport
ip address 10.0.13.1/24
ip ospf network point-to-point
ip ospf cost 3
exit
interface PortC
no switchport
ip address 10.0.14.1/24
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
ip address 10.0.12.2/24
ip ospf network point-to-point
ip ospf cost 3
exit
interface PortB
no switchport
ip address 10.0.25.1/24
ip ospf network point-to-point
ip ospf cost 2
exit
interface PortC
no switchport
ip address 10.0.23.1/24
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
ip address 10.0.25.2/24
ip ospf network point-to-point
ip ospf cost 2
exit
interface PortB
no switchport
ip address 10.0.54.2/24
ip ospf network point-to-point
ip ospf cost 5
exit
interface loopback0
ip address 5.5.5.5/32
exit
router ospf
router-id 5.5.5.5
network 10.0.0.0/8 area 0
network 5.5.5.5/32 area 0
fast-reroute per-prefix enable
exit
end
```

DUTD：

```text
configure terminal
interface PortA
no switchport
ip address 10.0.13.2/24
ip ospf network point-to-point
ip ospf cost 3
exit
interface PortB
no switchport
ip address 10.0.23.2/24
ip ospf network point-to-point
ip ospf cost 1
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

DUTE：

```text
configure terminal
interface PortA
no switchport
ip address 10.0.14.2/24
ip ospf network point-to-point
ip ospf cost 3
exit
interface PortB
no switchport
ip address 10.0.54.1/24
ip ospf network point-to-point
ip ospf cost 5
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

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 下发初始配置 | 按 4.1 在 DUTA、DUTB、DUTC、DUTD、DUTE 下发配置 | 所有配置命令均被接受，无错误回显 |
| 基线 | 等待邻居就绪 | 各 DUT 执行 `show ip ospf neighbor` | 120s 内回显包含 `Full` |
| 基线 | 等待路由与默认备份就绪 | DUTA：`show ip route 5.5.5.5` | 120s 内回显包含 `10.0.12.2,`、`via` 与 `repair path: 10.0.14.2 via` |
| 观测 | 校验默认优先级选路 | DUTA：`show ip route 5.5.5.5`；`show ip ospf fast-reroute per-prefix` | 主下一跳为 `10.0.12.2`，备份下一跳为 `10.0.14.2`；`5.5.5.5/32` 表项类型为 `link+node`、Primary nbr 为 `2.2.2.2`、Backup nbr 为 `10.0.14.2` |
| 观测 | 配置并校验 node-protecting index 10 | DUTA：`fast-reroute per-prefix tie-break node-protecting index 10` | 命令被接受；备份下一跳保持 `10.0.14.2`，表项类型为 `link+node` |
| 观测 | 配置并校验 downstream index 10 | DUTA：`fast-reroute per-prefix tie-break downstream index 10` | 命令被接受；备份下一跳切换为 `10.0.13.2`，表项类型为 `link`，回显不包含 `repair path: 10.0.14.2 via` |
| 观测 | 配置并校验 downstream-path index 10 | DUTA：`fast-reroute per-prefix tie-break downstream-path index 10` | 命令被接受；备份下一跳切换为 `10.0.13.2`，表项类型为 `link` |
| 观测 | 配置并校验 node-protecting required index 10 | DUTA：`fast-reroute per-prefix tie-break node-protecting required index 10` | 命令被接受；仅保留满足节点保护的候选，备份下一跳为 `10.0.14.2`，表项类型为 `link+node` |
| 观测 | 配置并校验 downstream required index 10 | DUTA：`fast-reroute per-prefix tie-break downstream required index 10` | 命令被接受；仅保留满足下游条件的候选，备份下一跳为 `10.0.13.2`，表项类型为 `link` |
| 观测 | 配置并校验 downstream-path required index 10 | DUTA：`fast-reroute per-prefix tie-break downstream-path required index 10` | 命令被接受；备份下一跳为 `10.0.13.2`，表项类型为 `link` |
| 观测 | 测 downstream 默认 index 上边界 | DUTA：`fast-reroute per-prefix tie-break node-protecting index 89` | 命令被接受；备份为 `10.0.14.2`（link+node），说明 `node-protecting` 89 高于 `downstream` 默认优先级 |
| 观测 | 测 downstream 默认 index 下边界 | DUTA：`fast-reroute per-prefix tie-break node-protecting index 91` | 命令被接受；备份切换为 `10.0.13.2`（link），结合上一步说明 `downstream`/`downstream-path` 默认 index 为 90 |
| 观测 | 校验 index 优先级 1 | DUTA：`fast-reroute per-prefix tie-break node-protecting index 10`；`fast-reroute per-prefix tie-break downstream index 20` | 命令均被接受；`node-protecting` 的 index 更小，备份下一跳保持 `10.0.14.2`，表项类型为 `link+node` |
| 观测 | 校验 index 优先级 2 | DUTA：`fast-reroute per-prefix tie-break downstream index 10`；`fast-reroute per-prefix tie-break node-protecting index 20` | 命令均被接受；`downstream` 的 index 更小，备份下一跳切换为 `10.0.13.2`，表项类型为 `link` |
| 观测 | 校验 required 交集为空 | DUTA：`fast-reroute per-prefix tie-break node-protecting required index 10`；`fast-reroute per-prefix tie-break downstream required index 20` | 命令均被接受；无候选同时满足两个 required，`show ip route 5.5.5.5` 回显不包含 `repair path:`，`show ip ospf fast-reroute per-prefix` 回显不包含 `5.5.5.5/32` |
| 恢复 | 清除 tie-break 配置 | DUTA：`no fast-reroute per-prefix tie-break` | 命令被接受；备份下一跳恢复为默认 `10.0.14.2`，表项类型为 `link+node` |
| 基线 | 校验转发面 | DUTA：`ping 5.5.5.5`；`show ip route 5.5.5.5` | 60s 内回显包含 `0% packet loss`；路由包含 `* 10.0.12.2,`、`via` 与 `repair path: 10.0.14.2 via` |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | DUTA：`show ip ospf fast-reroute per-prefix` | 5.5.5.5/32 的 Type、Primary nbr、Backup nbr 与 4.2 中各 tie-break 类型的预期一致；`node-protecting`/`downstream`/`downstream-path` 的 `required` 分别过滤不满足条件的候选；两个 `required` 同时配置时无 LFA 表项；清除配置后恢复默认 LFA 表项 |
| 表项面 | DUTA：`show ip route 5.5.5.5` | 主下一跳始终为 `10.0.12.2`；`repair path:` 下一跳与 4.2 中预期一致；required 交集为空时回显不包含 `repair path:`；清除 tie-break 后恢复为 `10.0.14.2` |
| 协议状态面 | DUTA：`show running-config \| include tie-break`；各类型配置命令回显 | tie-break 命令被接受，回显不包含 `% Invalid input`、`% Incomplete command`、`% OSPF unknown error`、`Protocol daemon is not running` 与 `Cannot get reply from protocol daemon` |
| 转发面 | DUTA：`ping 5.5.5.5` | 60s 内回显包含 `0% packet loss` |
| 恢复 / 资源面 | 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显不包含 `router ospf` 与本用例新增的 tie-break 配置（残留对象数 = 0） |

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

DUTB：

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

DUTC：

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

DUTE：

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

清理后检查：

- 在 DUTA、DUTB、DUTC、DUTD、DUTE 执行 `show running-config`，确认 4.1 与 4.2 中新增的配置对象均已删除，残留对象数 = 0。
- 清理命令返回成功，无 `% Invalid input`、`% Incomplete command` 等错误回显。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 步骤：基线 / 下发初始配置 | 所有配置命令均被接受，无错误回显 |  |  |  |
| 步骤：基线 / 等待邻居就绪 | 120s 内回显包含 `Full` |  |  |  |
| 步骤：基线 / 等待路由与默认备份就绪 | 回显包含 `10.0.12.2,`、`via` 与 `repair path: 10.0.14.2 via` |  |  |  |
| 步骤：观测 / 校验默认优先级选路 | 备份为 `10.0.14.2`，类型为 `link+node` |  |  |  |
| 步骤：观测 / 配置并校验 node-protecting index 10 | 备份保持 `10.0.14.2`，类型为 `link+node` |  |  |  |
| 步骤：观测 / 配置并校验 downstream index 10 | 备份切换为 `10.0.13.2`，类型为 `link` |  |  |  |
| 步骤：观测 / 配置并校验 downstream-path index 10 | 备份切换为 `10.0.13.2`，类型为 `link` |  |  |  |
| 步骤：观测 / 配置并校验 node-protecting required index 10 | 备份为 `10.0.14.2`，类型为 `link+node` |  |  |  |
| 步骤：观测 / 配置并校验 downstream required index 10 | 备份为 `10.0.13.2`，类型为 `link` |  |  |  |
| 步骤：观测 / 配置并校验 downstream-path required index 10 | 备份为 `10.0.13.2`，类型为 `link` |  |  |  |
| 步骤：观测 / 测 downstream 默认 index 上边界 | 备份为 `10.0.14.2`（link+node） |  |  |  |
| 步骤：观测 / 测 downstream 默认 index 下边界 | 备份为 `10.0.13.2`（link） |  |  |  |
| 步骤：观测 / 校验 index 优先级 1 | `node-protecting` index 更小时备份为 `10.0.14.2` |  |  |  |
| 步骤：观测 / 校验 index 优先级 2 | `downstream` index 更小时备份为 `10.0.13.2` |  |  |  |
| 步骤：观测 / 校验 required 交集为空 | 无 `repair path:` 与 `5.5.5.5/32` LFA 表项 |  |  |  |
| 步骤：恢复 / 清除 tie-break 配置 | 恢复默认备份 `10.0.14.2`，类型为 `link+node` |  |  |  |
| 步骤：基线 / 校验转发面 | `ping 5.5.5.5` 回显 `0% packet loss`；路由主备下一跳正确 |  |  |  |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 观测：协议状态面 / DUTA：`show ip ospf fast-reroute per-prefix` | 各 tie-break 配置下 LFA 类型与备份下一跳符合预期，required 与清除行为正确 |  |  |  |
| 观测：表项面 / DUTA：`show ip route 5.5.5.5` | 主下一跳保持 `10.0.12.2`，`repair path:` 随 tie-break 配置切换并在清除后恢复 |  |  |  |
| 观测：协议状态面 / DUTA：tie-break 命令回显 | 命令均被接受，无错误与守护进程异常回显 |  |  |  |
| 观测：转发面 / DUTA：`ping 5.5.5.5` | 60s 内回显包含 `0% packet loss` |  |  |  |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
