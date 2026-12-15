# 多区域 ABR 汇总、外部 Type-1/Type-2 与默认路由正确发布但不受 LFA 保护，单 ABR 故障后撤销

## 1. 基本信息

- 用例编号：`0110`
- 用例标题：多区域 ABR 汇总、外部 Type-1/Type-2 与默认路由正确发布但不受 LFA 保护，单 ABR 故障后撤销
- 所属特性 / 分组：`05-IP_ROUTE` / `03-ospf` / `02-ospf_lfa`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default`；支持本用例所需端口与特性 |
| 软件版本 | 支持本用例特性的软件版本，且接受 4.1 中全部命令 |
| License | 无 |
| 端口数量 | 按拓扑需要 2~4 个三层接口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
+--------+                   +--------+                   +--------+
|  DUTA  |--PortA <=> PortA--|  DUTB  |--PortB <=> PortB--|  DUTC  |
+--------+                   +--------+                   +--------+
```

| 设备 | 接口 | 对端设备 | 对端接口 |
| --- | --- | --- | --- |
| DUTA | PortA | DUTB | PortA |
| DUTB | PortB | DUTC | PortB |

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
exit
interface loopback0
ip address 1.1.1.1/32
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
network 10.0.23.0/24 area 1
network 2.2.2.2/32 area 0
area 1 range 3.3.0.0/16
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
interface loopback0
ip address 3.3.3.3/32
exit
interface loopback1
ip address 172.16.1.1/32
exit
ip route 172.17.0.0/16 null0
router ospf
network 10.0.23.0/24 area 1
network 3.3.3.3/32 area 1
redistribute connected metric 20 metric-type 2
redistribute static metric 20 metric-type 1
default-information originate always metric-type 2
fast-reroute per-prefix enable
exit
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 下发初始配置 | 按 4.1 在 DUTA、DUTB、DUTC 下发配置 | 所有配置命令均被接受，无错误回显 |
| 基线 | 等待就绪并检查 | DUTA：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |
| 基线 | 等待就绪并检查 | DUTB：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |
| 基线 | 等待就绪并检查 | DUTC：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |
| 基线 | 等待就绪并检查 | DUTA：`show ip ospf route` | 在 60s 内轮询，回显包含 `3.3.0.0/16` |
| 基线 | 等待就绪并检查 | DUTA：`show ip ospf route` | 在 90s 内轮询，回显包含 `E1`、`172.17.0.0/16` |
| 基线 | 查询并校验 | DUTA：`show ip ospf route` | 回显同时包含 `IA`、`3.3.0.0/16`；`E1`、`172.17.0.0/16`；`E2`、`172.16.1.1/32`；`E2`、`0.0.0.0/0` |
| 基线 | 查询并校验 | DUTA：`show ip ospf fast-reroute per-prefix` | 回显同时包含 `Area 0.0.0.0` 与 `Fast-reroute per-prefix`、`enabled`；`LFA prefixes` 的取值大于 0；`Protected by LFA` 的取值 = 0 |
| 基线 | 等待就绪并检查 | DUTA：`ping 3.3.3.3` | 在 60s 内轮询，回显包含 `0% packet loss` |
| 触发 | 下发触发/恢复配置 | DUTA：`interface PortA；shutdown` | 命令均被接受，设备进入下一观测状态 |
| 观测 | 等待就绪并检查 | DUTA：`show ip route 3.3.0.0/16` | 在 30s 内轮询，回显不包含 `3.3.0.0/16` |
| 观测 | 查询并校验 | DUTA：`show ip route 3.3.0.0/16` | 回显包含 `% Network not in table` |
| 观测 | 查询并校验 | DUTA：`show ip route 172.17.0.0/16` | 回显包含 `% Network not in table` |
| 观测 | 查询并校验 | DUTA：`show ip route 0.0.0.0/0` | 回显包含 `% Network not in table` |
| 恢复 | 下发触发/恢复配置 | DUTA：`interface PortA；no shutdown` | 命令均被接受，设备进入下一观测状态 |
| 观测 | 等待就绪并检查 | DUTA：`show ip route 3.3.0.0/16` | 在 60s 内轮询，回显包含 `10.0.12.2,`、`via` |
| 观测 | 等待就绪并检查 | DUTA：`show ip route 0.0.0.0/0` | 在 60s 内轮询，回显包含 `0.0.0.0/0` |
| 观测 | 等待就绪并检查 | DUTA：`ping 3.3.3.3` | 在 60s 内轮询，回显包含 `0% packet loss` |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | DUTA：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |
| 协议状态面 | DUTB：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |
| 协议状态面 | DUTC：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |
| 协议状态面 | DUTA：`show ip ospf route` | 在 60s 内轮询，回显包含 `3.3.0.0/16` |
| 协议状态面 | DUTA：`show ip ospf route` | 在 90s 内轮询，回显包含 `E1`、`172.17.0.0/16` |
| 协议状态面 | DUTA：`show ip ospf route` | 回显同时包含 `IA`、`3.3.0.0/16`；`E1`、`172.17.0.0/16`；`E2`、`172.16.1.1/32`；`E2`、`0.0.0.0/0` |
| 协议状态面 | DUTA：`show ip ospf fast-reroute per-prefix` | 回显同时包含 `Area 0.0.0.0` 与 `Fast-reroute per-prefix`、`enabled`；`LFA prefixes` 的取值大于 0；`Protected by LFA` 的取值 = 0 |
| 转发面 | DUTA：`ping 3.3.3.3` | 在 60s 内轮询，回显包含 `0% packet loss` |
| 表项面 | DUTA：`show ip route 3.3.0.0/16` | 在 30s 内轮询，回显不包含 `3.3.0.0/16` |
| 表项面 | DUTA：`show ip route 3.3.0.0/16` | 回显包含 `% Network not in table` |
| 表项面 | DUTA：`show ip route 172.17.0.0/16` | 回显包含 `% Network not in table` |
| 表项面 | DUTA：`show ip route 0.0.0.0/0` | 回显包含 `% Network not in table` |
| 表项面 | DUTA：`show ip route 3.3.0.0/16` | 在 60s 内轮询，回显包含 `10.0.12.2,`、`via` |
| 表项面 | DUTA：`show ip route 0.0.0.0/0` | 在 60s 内轮询，回显包含 `0.0.0.0/0` |
| 恢复 / 资源面 | 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |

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
no ip ospf network
no ip address
switchport
exit
interface PortB
no shutdown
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
no ip route 172.17.0.0/16 null0
interface PortB
no shutdown
no ip ospf network
no ip address
switchport
exit
no interface loopback0
no interface loopback1
end
```

清理后检查：

- 在 DUTA、DUTB、DUTC 执行 `show running-config`，确认 4.1 与 4.2 中新增的配置对象均已删除，残留对象数 = 0。
- 清理命令返回成功，无 `% Invalid input`、`% Incomplete command` 等错误回显。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 步骤：基线 / 下发初始配置 | 所有配置命令均被接受，无错误回显 |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `Full` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `Full` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `Full` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `3.3.0.0/16` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `E1`、`172.17.0.0/16` |  |  |  |
| 步骤：基线 / 查询并校验 | 回显同时包含 `IA`、`3.3.0.0/16`；`E1`、`172.17.0.0/16`；`E2`、`172.16.1.1/32`；`E2`、`0.0.0.0/0` |  |  |  |
| 步骤：基线 / 查询并校验 | 回显同时包含 `Area 0.0.0.0` 与 `Fast-reroute per-prefix`、`enabled`；`LFA prefixes` 的取值大于 0；`Protected by LFA` 的取值 = 0 |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `0% packet loss` |  |  |  |
| 步骤：触发 / 下发触发/恢复配置 | 命令均被接受，设备进入下一观测状态 |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 30s 内轮询，回显不包含 `3.3.0.0/16` |  |  |  |
| 步骤：观测 / 查询并校验 | 回显包含 `% Network not in table` |  |  |  |
| 步骤：观测 / 查询并校验 | 回显包含 `% Network not in table` |  |  |  |
| 步骤：观测 / 查询并校验 | 回显包含 `% Network not in table` |  |  |  |
| 步骤：恢复 / 下发触发/恢复配置 | 命令均被接受，设备进入下一观测状态 |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `10.0.12.2,`、`via` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `0.0.0.0/0` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `0% packet loss` |  |  |  |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 观测：协议状态面 / DUTA：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |  |  |  |
| 观测：协议状态面 / DUTB：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |  |  |  |
| 观测：协议状态面 / DUTC：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |  |  |  |
| 观测：协议状态面 / DUTA：`show ip ospf route` | 在 60s 内轮询，回显包含 `3.3.0.0/16` |  |  |  |
| 观测：协议状态面 / DUTA：`show ip ospf route` | 在 90s 内轮询，回显包含 `E1`、`172.17.0.0/16` |  |  |  |
| 观测：协议状态面 / DUTA：`show ip ospf route` | 回显同时包含 `IA`、`3.3.0.0/16`；`E1`、`172.17.0.0/16`；`E2`、`172.16.1.1/32`；`E2`、`0.0.0.0/0` |  |  |  |
| 观测：协议状态面 / DUTA：`show ip ospf fast-reroute per-prefix` | 回显同时包含 `Area 0.0.0.0` 与 `Fast-reroute per-prefix`、`enabled`；`LFA prefixes` 的取值大于 0；`Protected by LFA` 的取值 = 0 |  |  |  |
| 观测：转发面 / DUTA：`ping 3.3.3.3` | 在 60s 内轮询，回显包含 `0% packet loss` |  |  |  |
| 观测：表项面 / DUTA：`show ip route 3.3.0.0/16` | 在 30s 内轮询，回显不包含 `3.3.0.0/16` |  |  |  |
| 观测：表项面 / DUTA：`show ip route 3.3.0.0/16` | 回显包含 `% Network not in table` |  |  |  |
| 观测：表项面 / DUTA：`show ip route 172.17.0.0/16` | 回显包含 `% Network not in table` |  |  |  |
| 观测：表项面 / DUTA：`show ip route 0.0.0.0/0` | 回显包含 `% Network not in table` |  |  |  |
| 观测：表项面 / DUTA：`show ip route 3.3.0.0/16` | 在 60s 内轮询，回显包含 `10.0.12.2,`、`via` |  |  |  |
| 观测：表项面 / DUTA：`show ip route 0.0.0.0/0` | 在 60s 内轮询，回显包含 `0.0.0.0/0` |  |  |  |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
