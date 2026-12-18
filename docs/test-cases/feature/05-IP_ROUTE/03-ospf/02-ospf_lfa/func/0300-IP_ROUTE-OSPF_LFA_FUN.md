# OSPF LFA tie-break 按 primary-path 与 secondary-path 优先级在 ECMP 成员和非 ECMP 备份间切换

## 1. 基本信息

- 用例编号：`0300`
- 用例标题：OSPF LFA tie-break 按 primary-path 与 secondary-path 优先级在 ECMP 成员和非 ECMP 备份间切换
- 所属特性 / 分组：`05-IP_ROUTE` / `03-ospf` / `02-ospf_lfa`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default`；支持本用例所需端口与特性 |
| 软件版本 | 支持 `fast-reroute per-prefix enable` 与 `fast-reroute per-prefix tie-break primary-path`/`secondary-path` 命令 |
| License | 无 |
| 端口数量 | 5 台 DUT，DUTA 3 个三层接口，DUTE 3 个三层接口，其余 DUT 各 2 个三层接口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
                 +-----------------------------------+
                 |               DUTA                |
                 +----+--------------+--------------++
                      |              |              |
                    PortA          PortB          PortC
                      |              |              |
                    PortA          PortA          PortA
                      |              |              |
                 +----+-----+   +----+-----+   +----+-----+
                 |   DUTB   |   |   DUTC   |   |   DUTD   |
                 +----+-----+   +----+-----+   +----+-----+
                      |              |              |
                    PortB          PortB          PortB
                      |              |              |
                    PortA          PortB          PortC
                      |              |              |
                 +----+--------------+--------------+----+
                 |               DUTE                  |
                 +-------------------------------------+
```

| 设备 | 接口 | 对端设备 | 对端接口 |
| --- | --- | --- | --- |
| DUTA | PortA | DUTB | PortA |
| DUTA | PortB | DUTC | PortA |
| DUTA | PortC | DUTD | PortA |
| DUTB | PortB | DUTE | PortA |
| DUTC | PortB | DUTE | PortB |
| DUTD | PortB | DUTE | PortC |

DUTA 到 DUTE loopback（5.5.5.5/32）存在两条等价主路径：经 DUTB（10.0.12.2）开销 4，经 DUTC（10.0.13.2）开销 4；DUTD（10.0.14.2）为非 ECMP 第三方 LFA，经 DUTD 到目的的开销为 5。`primary-path` 优先从 ECMP 集合中选择备份路径，`secondary-path` 优先选择非 ECMP 备份路径。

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
ip ospf cost 1
exit
interface PortB
no switchport
ip address 10.0.25.1/24
ip ospf network point-to-point
ip ospf cost 2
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
ip address 10.0.13.2/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface PortB
no switchport
ip address 10.0.35.1/24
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
ip address 10.0.14.2/24
ip ospf network point-to-point
ip ospf cost 2
exit
interface PortB
no switchport
ip address 10.0.45.1/24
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

DUTE：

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
ip address 10.0.35.2/24
ip ospf network point-to-point
ip ospf cost 2
exit
interface PortC
no switchport
ip address 10.0.45.2/24
ip ospf network point-to-point
ip ospf cost 2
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

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 下发初始配置 | 按 4.1 在 DUTA、DUTB、DUTC、DUTD、DUTE 下发配置 | 所有配置命令均被接受，无错误回显 |
| 基线 | 等待邻居就绪 | 各 DUT 执行 `show ip ospf neighbor` | 120s 内回显包含 `Full` |
| 基线 | 等待 ECMP 主路径与默认备份就绪 | DUTA：`show ip route 5.5.5.5` | 120s 内回显包含 `10.0.12.2,`、`via` 与 `repair path: 10.0.13.2 via` |
| 观测 | 校验默认 ECMP 成员互备 | DUTA：`show ip route 5.5.5.5`；`show ip ospf fast-reroute per-prefix` | 主下一跳为 `10.0.12.2` 与 `10.0.13.2`；两者 `repair path:` 分别为 `10.0.13.2` 与 `10.0.12.2`；`5.5.5.5/32` 有两条 LFA 表项：Primary `2.2.2.2`/Backup `10.0.13.2`（link+node）与 Primary `3.3.3.3`/Backup `10.0.12.2`（link+node） |
| 观测 | 配置并校验 primary-path index 10 | DUTA：`fast-reroute per-prefix tie-break primary-path index 10` | 命令被接受；保持 ECMP 成员互备，两个主下一跳的 `repair path:` 分别为 `10.0.13.2` 与 `10.0.12.2` |
| 观测 | 配置并校验 secondary-path index 10 | DUTA：`fast-reroute per-prefix tie-break secondary-path index 10` | 命令被接受；两个主下一跳的 `repair path:` 均切换为 `10.0.14.2`（非 ECMP 候选 DUTD，开销 5），不再包含 `repair path: 10.0.12.2` 与 `repair path: 10.0.13.2`；两条 LFA 表项 Backup nbr 均为 `10.0.14.2` |
| 观测 | 校验 index 优先级 1 | DUTA：`fast-reroute per-prefix tie-break secondary-path index 10`；`fast-reroute per-prefix tie-break primary-path index 80` | 命令均被接受；`secondary-path` 的 index 更小，保持非 ECMP 备份 `10.0.14.2` |
| 观测 | 校验 index 优先级 2 | DUTA：`fast-reroute per-prefix tie-break primary-path index 10`；`fast-reroute per-prefix tie-break secondary-path index 80` | 命令均被接受；`primary-path` 的 index 更小，恢复 ECMP 成员互备 `10.0.13.2`/`10.0.12.2` |
| 观测 | 配置并校验 primary-path required index 10 | DUTA：`fast-reroute per-prefix tie-break primary-path required index 10` | 命令被接受；保持 ECMP 成员互备，两条 LFA 表项 Backup nbr 分别为 `10.0.13.2` 与 `10.0.12.2` |
| 恢复 | 清除 tie-break 配置 | DUTA：`no fast-reroute per-prefix tie-break` | 命令被接受；恢复默认 ECMP 成员互备 |
| 基线 | 校验转发面 | DUTA：`ping 5.5.5.5`；`show ip route 5.5.5.5` | 60s 内回显包含 `0% packet loss`；路由包含两条主下一跳及各自 `repair path:` |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | DUTA：`show ip ospf fast-reroute per-prefix` | 5.5.5.5/32 存在两条 LFA 表项；默认、`primary-path`、`primary-path required` 以及 `primary-path` index 较小时 Backup nbr 分别为 `10.0.13.2` 与 `10.0.12.2`；`secondary-path` index 较小时两条 Backup nbr 均为 `10.0.14.2`；清除配置后恢复默认 |
| 表项面 | DUTA：`show ip route 5.5.5.5` | 两条 ECMP 主下一跳保持 `10.0.12.2` 与 `10.0.13.2`；ECMP 成员互备时 `repair path:` 分别为 `10.0.13.2` 与 `10.0.12.2`；secondary-path 优先级高时两条 `repair path:` 均为 `10.0.14.2` 且不包含原 ECMP 互备 repair path |
| 协议状态面 | DUTA：tie-break 配置命令回显 | 命令均被接受，回显不包含 `% Invalid input`、`% Incomplete command`、`% OSPF unknown error`、`Protocol daemon is not running` 与 `Cannot get reply from protocol daemon` |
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

- 在 DUTA、DUTB、DUTC、DUTD、DUTE 执行 `show running-config`，确认 4.1 与 4.2 中新增的配置对象均已删除，残留对象数 = 0。
- 清理命令返回成功，无 `% Invalid input`、`% Incomplete command` 等错误回显。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 步骤：基线 / 下发初始配置 | 所有配置命令均被接受，无错误回显 |  |  |  |
| 步骤：基线 / 等待邻居就绪 | 120s 内回显包含 `Full` |  |  |  |
| 步骤：基线 / 等待 ECMP 主路径与默认备份就绪 | 回显包含 `10.0.12.2,`、`via` 与 `repair path: 10.0.13.2 via` |  |  |  |
| 步骤：观测 / 校验默认 ECMP 成员互备 | 两个主下一跳的 repair path 分别为 `10.0.13.2` 与 `10.0.12.2` |  |  |  |
| 步骤：观测 / 配置并校验 primary-path index 10 | 保持 ECMP 成员互备 |  |  |  |
| 步骤：观测 / 配置并校验 secondary-path index 10 | 两条 repair path 均切换为 `10.0.14.2`，Backup nbr 均为 `10.0.14.2` |  |  |  |
| 步骤：观测 / 校验 index 优先级 1 | `secondary-path` index 更小时保持 `10.0.14.2` |  |  |  |
| 步骤：观测 / 校验 index 优先级 2 | `primary-path` index 更小时恢复 ECMP 成员互备 |  |  |  |
| 步骤：观测 / 配置并校验 primary-path required index 10 | 保持 ECMP 成员互备 |  |  |  |
| 步骤：恢复 / 清除 tie-break 配置 | 恢复默认 ECMP 成员互备 |  |  |  |
| 步骤：基线 / 校验转发面 | `ping 5.5.5.5` 回显 `0% packet loss`；路由主备下一跳正确 |  |  |  |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 观测：协议状态面 / DUTA：`show ip ospf fast-reroute per-prefix` | 两条 LFA 表项的 Backup nbr 按 primary-path/secondary-path 优先级切换并在清除后恢复 |  |  |  |
| 观测：表项面 / DUTA：`show ip route 5.5.5.5` | 两条 ECMP 主下一跳保持不变，repair path 在 ECMP 互备与非 ECMP 备份间切换 |  |  |  |
| 观测：协议状态面 / DUTA：tie-break 命令回显 | 命令均被接受，无错误与守护进程异常回显 |  |  |  |
| 观测：转发面 / DUTA：`ping 5.5.5.5` | 60s 内回显包含 `0% packet loss` |  |  |  |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
