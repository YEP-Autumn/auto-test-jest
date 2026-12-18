# OSPF LFA tie-break 默认优先级边界可由行为测出，index 修改与 required 可覆盖默认排序

## 1. 基本信息

- 用例编号：`0310`
- 用例标题：OSPF LFA tie-break 默认优先级边界可由行为测出，index 修改与 required 可覆盖默认排序
- 所属特性 / 分组：`05-IP_ROUTE` / `03-ospf` / `02-ospf_lfa`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default`；支持本用例所需端口与特性 |
| 软件版本 | 支持 `fast-reroute per-prefix enable` 与 `fast-reroute per-prefix tie-break` 命令及 `required` 参数 |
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

DUTA 到 DUTC loopback（5.5.5.5/32）的主路径为 ECMP：经 DUTB（10.0.12.2）和 DUTD（10.0.13.2）开销均为 5。对主下一跳 DUTB 的两个候选 LFA：

- DUTD（10.0.13.2）：ECMP 成员，满足 `primary-path` 与 `downstream`，但到目的路径经过 DUTB，不满足 `node-protecting`；
- DUTE（10.0.14.2）：非 ECMP 第三方 LFA，绕开 DUTB 满足 `node-protecting`，但不满足 `primary-path`、`downstream` 与 `secondary-path` 的“非 ECMP”条件。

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
ip ospf cost 2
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
ip ospf cost 2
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
ip ospf cost 2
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
ip ospf cost 4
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
ip ospf cost 1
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
ip ospf cost 2
exit
interface PortB
no switchport
ip address 10.0.54.1/24
ip ospf network point-to-point
ip ospf cost 4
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
| 基线 | 等待邻居与默认备份就绪 | 各 DUT 执行 `show ip ospf neighbor`；DUTA 执行 `show ip route 5.5.5.5` | 120s 内邻居包含 `Full`；路由包含 `repair path: 10.0.13.2 via` |
| 观测 | 校验默认 primary-path 优先 | DUTA：`show ip route 5.5.5.5`；`show ip ospf fast-reroute per-prefix` | 主下一跳 `10.0.12.2` 的备份为 `10.0.13.2`（DUTD，link），`node-protecting` 候选 DUTE 未被选中 |
| 观测 | 修改 secondary-path 后高于默认 primary-path | DUTA：`fast-reroute per-prefix tie-break secondary-path index 10` | 备份切换为 `10.0.14.2`（link+node），修改后的 secondary-path 10 高于 primary-path 默认 20 |
| 观测 | 修改 primary-path 后重新高于 secondary-path | DUTA：`fast-reroute per-prefix tie-break secondary-path index 10`；`fast-reroute per-prefix tie-break primary-path index 5` | 备份切换为 `10.0.13.2`（link），修改后的 primary-path 5 高于 secondary-path 10 |
| 观测 | 修改 node-protecting 后高于修改后的 primary-path | DUTA：`fast-reroute per-prefix tie-break node-protecting index 5`；`fast-reroute per-prefix tie-break primary-path index 10` | 备份切换为 `10.0.14.2`（link+node），修改后的 node-protecting 5 高于 primary-path 10 |
| 观测 | 测 primary-path 默认 index 上边界 | DUTA：`fast-reroute per-prefix tie-break node-protecting index 19` | 备份切换为 `10.0.14.2`（link+node），说明 `node-protecting` 19 高于 `primary-path` 默认值 |
| 观测 | 测 primary-path 默认 index 下边界 | DUTA：`fast-reroute per-prefix tie-break node-protecting index 21` | 备份保持 `10.0.13.2`（link），结合上一步说明 `primary-path` 默认 index 为 20 |
| 观测 | 测 node-protecting 默认 index 上边界 | DUTA：`fast-reroute per-prefix tie-break primary-path index 29` | 备份为 `10.0.13.2`（link），说明 `primary-path` 29 高于 `node-protecting` 默认值 |
| 观测 | 测 node-protecting 默认 index 下边界 | DUTA：`fast-reroute per-prefix tie-break primary-path index 31` | 备份切换为 `10.0.14.2`（link+node），结合上一步说明 `node-protecting` 默认 index 为 30 |
| 观测 | 测 secondary-path 默认值下界 | DUTA：`fast-reroute per-prefix tie-break primary-path index 254`；`fast-reroute per-prefix tie-break node-protecting index 254`；`fast-reroute per-prefix tie-break downstream-path index 254` | 备份保持 `10.0.13.2`（link），说明 `secondary-path` 默认 index 高于 254，即 255 |
| 观测 | 校验 secondary-path 修改后优先级 | DUTA：在上述三条命令基础上增加；`fast-reroute per-prefix tie-break secondary-path index 10` | 备份切换为 `10.0.14.2`（link+node），非 ECMP 候选抢占 |
| 观测 | 校验默认 downstream 高于 secondary | DUTA：`fast-reroute per-prefix tie-break primary-path index 255`；`fast-reroute per-prefix tie-break node-protecting index 255` | 备份为 `10.0.13.2`（link），说明默认 downstream 90 高于 secondary 255 |
| 观测 | 校验修改 secondary 高于默认 downstream | DUTA：在上述命令基础上增加；`fast-reroute per-prefix tie-break secondary-path index 10` | 备份切换为 `10.0.14.2`（link+node） |
| 观测 | 校验 node-protecting required 覆盖 index | DUTA：`fast-reroute per-prefix tie-break node-protecting required index 200`；`fast-reroute per-prefix tie-break primary-path index 10` | 备份为 `10.0.14.2`（link+node），required 排除不满足节点保护但 primary-path index 10 的候选 |
| 观测 | 校验 downstream required 覆盖 index | DUTA：`fast-reroute per-prefix tie-break downstream required index 200`；`fast-reroute per-prefix tie-break node-protecting index 10` | 备份为 `10.0.13.2`（link），required 排除不满足下游条件的候选 |
| 观测 | 校验 downstream-path required 覆盖 index | DUTA：`fast-reroute per-prefix tie-break downstream-path required index 200`；`fast-reroute per-prefix tie-break node-protecting index 10` | 备份为 `10.0.13.2`（link） |
| 观测 | 校验 primary-path required 覆盖 index | DUTA：`fast-reroute per-prefix tie-break primary-path required index 200`；`fast-reroute per-prefix tie-break secondary-path index 10` | 备份为 `10.0.13.2`（link），required 排除不满足 ECMP 条件的候选 |
| 恢复 | 清除 tie-break 配置 | DUTA：`no fast-reroute per-prefix tie-break` | 恢复默认备份 `10.0.13.2`（link） |
| 基线 | 校验转发面 | DUTA：`ping 5.5.5.5`；`show ip route 5.5.5.5` | 60s 内回显包含 `0% packet loss`；路由包含 `* 10.0.12.2,`、`via` 与 `repair path: 10.0.13.2 via` |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | DUTA：`show ip ospf fast-reroute per-prefix` | 5.5.5.5/32 表项在默认、index 边界、index 交换与 required 组合下 Type 与 Backup nbr 符合 4.2 预期；默认排序满足 primary-path20 > node-protecting30，secondary-path 默认255，且 index 修改可翻转选择 |
| 表项面 | DUTA：`show ip route 5.5.5.5` | 主下一跳保持 `10.0.12.2`；`repair path:` 在 `10.0.13.2` 与 `10.0.14.2` 间按 tie-break 配置切换；清除配置后恢复为 `10.0.13.2` |
| 协议状态面 | DUTA：tie-break 命令回显 | 命令均被接受，回显不包含 `% Invalid input`、`% Incomplete command`、`% OSPF unknown error`、`Protocol daemon is not running` 与 `Cannot get reply from protocol daemon` |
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
| 步骤：基线 / 等待邻居与默认备份就绪 | 邻居 `Full`，路由 repair path 为 `10.0.13.2` |  |  |  |
| 步骤：观测 / 校验默认 primary-path 优先 | 备份为 `10.0.13.2`（link） |  |  |  |
| 步骤：观测 / 修改 secondary-path 后高于默认 primary-path | 备份为 `10.0.14.2`（link+node） |  |  |  |
| 步骤：观测 / 修改 primary-path 后重新高于 secondary-path | 备份为 `10.0.13.2`（link） |  |  |  |
| 步骤：观测 / 修改 node-protecting 后高于修改后的 primary-path | 备份为 `10.0.14.2`（link+node） |  |  |  |
| 步骤：观测 / 测 primary-path 默认 index 上边界 | 备份为 `10.0.14.2`（link+node） |  |  |  |
| 步骤：观测 / 测 primary-path 默认 index 下边界 | 备份为 `10.0.13.2`（link） |  |  |  |
| 步骤：观测 / 测 node-protecting 默认 index 上边界 | 备份为 `10.0.13.2`（link） |  |  |  |
| 步骤：观测 / 测 node-protecting 默认 index 下边界 | 备份为 `10.0.14.2`（link+node） |  |  |  |
| 步骤：观测 / 测 secondary-path 默认值下界 | 备份为 `10.0.13.2`（link） |  |  |  |
| 步骤：观测 / 校验 secondary-path 修改后优先级 | 备份为 `10.0.14.2`（link+node） |  |  |  |
| 步骤：观测 / 校验默认 downstream 高于 secondary | 备份为 `10.0.13.2`（link） |  |  |  |
| 步骤：观测 / 校验修改 secondary 高于默认 downstream | 备份为 `10.0.14.2`（link+node） |  |  |  |
| 步骤：观测 / 校验 node-protecting required 覆盖 index | 备份为 `10.0.14.2`（link+node） |  |  |  |
| 步骤：观测 / 校验 downstream required 覆盖 index | 备份为 `10.0.13.2`（link） |  |  |  |
| 步骤：观测 / 校验 downstream-path required 覆盖 index | 备份为 `10.0.13.2`（link） |  |  |  |
| 步骤：观测 / 校验 primary-path required 覆盖 index | 备份为 `10.0.13.2`（link） |  |  |  |
| 步骤：恢复 / 清除 tie-break 配置 | 恢复默认备份 `10.0.13.2`（link） |  |  |  |
| 步骤：基线 / 校验转发面 | `ping 5.5.5.5` 回显 `0% packet loss`，路由主备下一跳正确 |  |  |  |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 观测：协议状态面 / DUTA：`show ip ospf fast-reroute per-prefix` | 默认与修改后优先级、required 行为符合预期 |  |  |  |
| 观测：表项面 / DUTA：`show ip route 5.5.5.5` | repair path 随 tie-break 配置切换并在清除后恢复 |  |  |  |
| 观测：协议状态面 / DUTA：tie-break 命令回显 | 命令均被接受，无错误与守护进程异常回显 |  |  |  |
| 观测：转发面 / DUTA：`ping 5.5.5.5` | 60s 内回显包含 `0% packet loss` |  |  |  |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
