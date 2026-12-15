# RFC 6571 Full Mesh 拓扑中所有目的前缀均有 LFA，单链路故障后仍可达

## 1. 基本信息

- 用例编号：`0350`
- 用例标题：RFC 6571 Full Mesh 拓扑中所有目的前缀均有 LFA，单链路故障后仍可达
- 所属特性 / 分组：`05-IP_ROUTE` / `03-ospf` / `02-ospf_lfa`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default`；支持本用例所需端口与特性 |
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

| 设备 | 接口 | 对端设备 | 对端接口 |
| --- | --- | --- | --- |
| DUTA | PortA | DUTB | PortA |
| DUTA | PortB | DUTC | PortA |
| DUTA | PortC | DUTD | PortA |
| DUTB | PortB | DUTC | PortB |
| DUTB | PortC | DUTD | PortB |
| DUTC | PortC | DUTD | PortC |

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
no shutdown
ip address 10.0.12.1/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface PortB
no switchport
no shutdown
ip address 10.0.13.1/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface PortC
no switchport
no shutdown
ip address 10.0.14.1/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface loopback0
ip address 1.1.1.1/32
no shutdown
exit
router ospf
router-id 1.1.1.1
network 10.0.12.0/24 area 0
network 10.0.13.0/24 area 0
network 10.0.14.0/24 area 0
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
ip ospf cost 1
exit
interface PortB
no switchport
no shutdown
ip address 10.0.23.1/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface PortC
no switchport
no shutdown
ip address 10.0.24.1/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface loopback0
ip address 2.2.2.2/32
no shutdown
exit
router ospf
router-id 2.2.2.2
network 10.0.12.0/24 area 0
network 10.0.23.0/24 area 0
network 10.0.24.0/24 area 0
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
no shutdown
ip address 10.0.13.2/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface PortB
no switchport
no shutdown
ip address 10.0.23.2/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface PortC
no switchport
no shutdown
ip address 10.0.34.1/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface loopback0
ip address 3.3.3.3/32
no shutdown
exit
router ospf
router-id 3.3.3.3
network 10.0.13.0/24 area 0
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
interface PortA
no switchport
no shutdown
ip address 10.0.14.2/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface PortB
no switchport
no shutdown
ip address 10.0.24.2/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface PortC
no switchport
no shutdown
ip address 10.0.34.2/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface loopback0
ip address 4.4.4.4/32
no shutdown
exit
router ospf
router-id 4.4.4.4
network 10.0.14.0/24 area 0
network 10.0.24.0/24 area 0
network 10.0.34.0/24 area 0
network 4.4.4.4/32 area 0
fast-reroute per-prefix enable
exit
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 下发初始配置 | 按 4.1 在 DUTA、DUTB、DUTC、DUTD 下发配置 | 所有配置命令均被接受，无错误回显 |
| 基线 | 等待就绪并检查 | DUTA：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |
| 基线 | 等待就绪并检查 | DUTB：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |
| 基线 | 等待就绪并检查 | DUTC：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |
| 基线 | 等待就绪并检查 | DUTD：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |
| 基线 | 等待就绪并检查 | DUTA：`show ip ospf neighbor` | 在 90s 内轮询，回显同一行依次包含 `2.2.2.2`、整数与 `Full` |
| 基线 | 等待就绪并检查 | DUTA：`show ip ospf neighbor` | 在 90s 内轮询，回显同一行依次包含 `3.3.3.3`、整数与 `Full` |
| 基线 | 等待就绪并检查 | DUTA：`show ip ospf neighbor` | 在 90s 内轮询，回显同一行依次包含 `4.4.4.4`、整数与 `Full` |
| 基线 | 等待就绪并检查 | DUTA：`show ip ospf route` | 在 90s 内轮询，回显包含 `2.2.2.2/32` |
| 基线 | 等待就绪并检查 | DUTA：`show ip ospf route` | 在 90s 内轮询，回显包含 `3.3.3.3/32` |
| 基线 | 等待就绪并检查 | DUTA：`show ip ospf route` | 在 90s 内轮询，回显包含 `4.4.4.4/32` |
| 基线 | 等待就绪并检查 | DUTA：`show ip ospf neighbor` | 在 90s 内轮询，回显同一行依次包含 `2.2.2.2`、整数与 `Full` |
| 基线 | 等待就绪并检查 | DUTA：`show ip ospf neighbor` | 在 90s 内轮询，回显同一行依次包含 `3.3.3.3`、整数与 `Full` |
| 基线 | 等待就绪并检查 | DUTA：`show ip ospf neighbor` | 在 90s 内轮询，回显同一行依次包含 `4.4.4.4`、整数与 `Full` |
| 基线 | 等待就绪并检查 | DUTA：`show ip ospf route` | 在 60s 内轮询，回显包含 `2.2.2.2/32` |
| 基线 | 等待就绪并检查 | DUTA：`show ip ospf route` | 在 60s 内轮询，回显包含 `3.3.3.3/32` |
| 基线 | 等待就绪并检查 | DUTA：`show ip ospf route` | 在 60s 内轮询，回显包含 `4.4.4.4/32` |
| 基线 | 等待就绪并检查 | DUTA：`show ip ospf fast-reroute per-prefix` | 在 60s 内轮询，回显包含 `Protected by LFA`，且其后的保护前缀计数为大于 0 的整数 |
| 基线 | 查询并校验 | DUTA：`show ip ospf fast-reroute per-prefix` | 回显同时包含 `Area 0.0.0.0` 与 `Fast-reroute per-prefix`、`enabled`，且 `LFA prefixes` 与 `Protected by LFA` 的取值均为大于 0 的整数 |
| 观测 | 校验全前缀 LFA 覆盖 | DUTA：`show ip ospf fast-reroute per-prefix`（以 2s 间隔轮询，最多 15 次，总时长 30s） | `LFA prefixes` 数量 > 0，且 `Protected by LFA` 数量 = `LFA prefixes` 数量 |
| 基线 | 等待就绪并检查 | DUTA：`show ip route 2.2.2.2` | 在 60s 内轮询，回显包含 `10.0.12.2,`、`via` |
| 基线 | 等待就绪并检查 | DUTA：`show ip route 3.3.3.3` | 在 60s 内轮询，回显包含 `10.0.13.2,`、`via` |
| 基线 | 等待就绪并检查 | DUTA：`show ip route 4.4.4.4` | 在 60s 内轮询，回显包含 `10.0.14.2,`、`via` |
| 基线 | 等待就绪并检查 | DUTA：`ping 2.2.2.2` | 在 60s 内轮询，回显包含 `0% packet loss` |
| 基线 | 等待就绪并检查 | DUTA：`ping 3.3.3.3` | 在 60s 内轮询，回显包含 `0% packet loss` |
| 基线 | 等待就绪并检查 | DUTA：`ping 4.4.4.4` | 在 60s 内轮询，回显包含 `0% packet loss` |
| 触发 | 下发触发/恢复配置 | DUTA：`interface PortB；shutdown` | 命令均被接受，设备进入下一观测状态 |
| 观测 | 等待就绪并检查 | DUTA：`show ip route 3.3.3.3` | 在 60s 内轮询，回显包含 `10.0.12.2, via` 或 `10.0.14.2, via` |
| 观测 | 等待就绪并检查 | DUTA：`show ip ospf route` | 在 60s 内轮询，回显包含 `3.3.3.3/32`，且下一跳为 `via 10.0.12.2` 或 `via 10.0.14.2` |
| 观测 | 等待就绪并检查 | DUTA：`ping 3.3.3.3` | 在 60s 内轮询，回显包含 `0% packet loss` |
| 观测 | 等待就绪并检查 | DUTA：`ping 2.2.2.2` | 在 60s 内轮询，回显包含 `0% packet loss` |
| 观测 | 等待就绪并检查 | DUTA：`ping 4.4.4.4` | 在 60s 内轮询，回显包含 `0% packet loss` |
| 恢复 | 下发触发/恢复配置 | DUTA：`interface PortB；no shutdown` | 命令均被接受，设备进入下一观测状态 |
| 观测 | 等待就绪并检查 | DUTA：`show ip route 3.3.3.3` | 在 60s 内轮询，回显包含 `10.0.13.2,`、`via` |
| 观测 | 等待就绪并检查 | DUTA：`show ip ospf fast-reroute per-prefix` | 在 60s 内轮询，回显包含 `Protected by LFA`，且其后的保护前缀计数为大于 0 的整数 |
| 观测 | 等待就绪并检查 | DUTA：`ping 3.3.3.3` | 在 60s 内轮询，回显包含 `0% packet loss` |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | DUTA：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |
| 协议状态面 | DUTB：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |
| 协议状态面 | DUTC：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |
| 协议状态面 | DUTD：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |
| 协议状态面 | DUTA：`show ip ospf neighbor` | 在 90s 内轮询，回显同一行依次包含 `2.2.2.2`、整数与 `Full` |
| 协议状态面 | DUTA：`show ip ospf neighbor` | 在 90s 内轮询，回显同一行依次包含 `3.3.3.3`、整数与 `Full` |
| 协议状态面 | DUTA：`show ip ospf neighbor` | 在 90s 内轮询，回显同一行依次包含 `4.4.4.4`、整数与 `Full` |
| 协议状态面 | DUTA：`show ip ospf route` | 在 90s 内轮询，回显包含 `2.2.2.2/32` |
| 协议状态面 | DUTA：`show ip ospf route` | 在 90s 内轮询，回显包含 `3.3.3.3/32` |
| 协议状态面 | DUTA：`show ip ospf route` | 在 90s 内轮询，回显包含 `4.4.4.4/32` |
| 协议状态面 | DUTA：`show ip ospf route` | 在 60s 内轮询，回显包含 `2.2.2.2/32` |
| 协议状态面 | DUTA：`show ip ospf route` | 在 60s 内轮询，回显包含 `3.3.3.3/32` |
| 协议状态面 | DUTA：`show ip ospf route` | 在 60s 内轮询，回显包含 `4.4.4.4/32` |
| 协议状态面 | DUTA：`show ip ospf fast-reroute per-prefix` | 在 60s 内轮询，回显包含 `Protected by LFA`，且其后的保护前缀计数为大于 0 的整数 |
| 协议状态面 | DUTA：`show ip ospf fast-reroute per-prefix` | 回显同时包含 `Area 0.0.0.0` 与 `Fast-reroute per-prefix`、`enabled`，且 `LFA prefixes` 与 `Protected by LFA` 的取值均为大于 0 的整数 |
| 协议状态面 | DUTA：`show ip ospf fast-reroute per-prefix`（以 2s 间隔轮询，最多 15 次，总时长 30s） | `LFA prefixes` 数量 > 0，且 `Protected by LFA` 数量 = `LFA prefixes` 数量 |
| 表项面 | DUTA：`show ip route 2.2.2.2` | 在 60s 内轮询，回显包含 `10.0.12.2,`、`via` |
| 表项面 | DUTA：`show ip route 3.3.3.3` | 在 60s 内轮询，回显包含 `10.0.13.2,`、`via` |
| 表项面 | DUTA：`show ip route 4.4.4.4` | 在 60s 内轮询，回显包含 `10.0.14.2,`、`via` |
| 转发面 | DUTA：`ping 2.2.2.2` | 在 60s 内轮询，回显包含 `0% packet loss` |
| 转发面 | DUTA：`ping 3.3.3.3` | 在 60s 内轮询，回显包含 `0% packet loss` |
| 转发面 | DUTA：`ping 4.4.4.4` | 在 60s 内轮询，回显包含 `0% packet loss` |
| 表项面 | DUTA：`show ip route 3.3.3.3` | 在 60s 内轮询，回显包含 `10.0.12.2, via` 或 `10.0.14.2, via` |
| 协议状态面 | DUTA：`show ip ospf route` | 在 60s 内轮询，回显包含 `3.3.3.3/32`，且下一跳为 `via 10.0.12.2` 或 `via 10.0.14.2` |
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

- 在 DUTA、DUTB、DUTC、DUTD 执行 `show running-config`，确认 4.1 与 4.2 中新增的配置对象均已删除，残留对象数 = 0。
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
| 步骤：基线 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `Full` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 90s 内轮询，回显同一行依次包含 `2.2.2.2`、整数与 `Full` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 90s 内轮询，回显同一行依次包含 `3.3.3.3`、整数与 `Full` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 90s 内轮询，回显同一行依次包含 `4.4.4.4`、整数与 `Full` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `2.2.2.2/32` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `3.3.3.3/32` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `4.4.4.4/32` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 90s 内轮询，回显同一行依次包含 `2.2.2.2`、整数与 `Full` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 90s 内轮询，回显同一行依次包含 `3.3.3.3`、整数与 `Full` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 90s 内轮询，回显同一行依次包含 `4.4.4.4`、整数与 `Full` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `2.2.2.2/32` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `3.3.3.3/32` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `4.4.4.4/32` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `Protected by LFA`，且其后的保护前缀计数为大于 0 的整数 |  |  |  |
| 步骤：基线 / 查询并校验 | 回显同时包含 `Area 0.0.0.0` 与 `Fast-reroute per-prefix`、`enabled`，且 `LFA prefixes` 与 `Protected by LFA` 的取值均为大于 0 的整数 |  |  |  |
| 步骤：观测 / 校验全前缀 LFA 覆盖 | `LFA prefixes` 数量 > 0，且 `Protected by LFA` 数量 = `LFA prefixes` 数量 |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `10.0.12.2,`、`via` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `10.0.13.2,`、`via` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `10.0.14.2,`、`via` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `0% packet loss` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `0% packet loss` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `0% packet loss` |  |  |  |
| 步骤：触发 / 下发触发/恢复配置 | 命令均被接受，设备进入下一观测状态 |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `10.0.12.2, via` 或 `10.0.14.2, via` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `3.3.3.3/32`，且下一跳为 `via 10.0.12.2` 或 `via 10.0.14.2` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `0% packet loss` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `0% packet loss` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `0% packet loss` |  |  |  |
| 步骤：恢复 / 下发触发/恢复配置 | 命令均被接受，设备进入下一观测状态 |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `10.0.13.2,`、`via` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `Protected by LFA`，且其后的保护前缀计数为大于 0 的整数 |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `0% packet loss` |  |  |  |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 观测：协议状态面 / DUTA：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |  |  |  |
| 观测：协议状态面 / DUTB：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |  |  |  |
| 观测：协议状态面 / DUTC：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |  |  |  |
| 观测：协议状态面 / DUTD：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |  |  |  |
| 观测：协议状态面 / DUTA：`show ip ospf neighbor` | 在 90s 内轮询，回显同一行依次包含 `2.2.2.2`、整数与 `Full` |  |  |  |
| 观测：协议状态面 / DUTA：`show ip ospf neighbor` | 在 90s 内轮询，回显同一行依次包含 `3.3.3.3`、整数与 `Full` |  |  |  |
| 观测：协议状态面 / DUTA：`show ip ospf neighbor` | 在 90s 内轮询，回显同一行依次包含 `4.4.4.4`、整数与 `Full` |  |  |  |
| 观测：协议状态面 / DUTA：`show ip ospf route` | 在 90s 内轮询，回显包含 `2.2.2.2/32` |  |  |  |
| 观测：协议状态面 / DUTA：`show ip ospf route` | 在 90s 内轮询，回显包含 `3.3.3.3/32` |  |  |  |
| 观测：协议状态面 / DUTA：`show ip ospf route` | 在 90s 内轮询，回显包含 `4.4.4.4/32` |  |  |  |
| 观测：协议状态面 / DUTA：`show ip ospf route` | 在 60s 内轮询，回显包含 `2.2.2.2/32` |  |  |  |
| 观测：协议状态面 / DUTA：`show ip ospf route` | 在 60s 内轮询，回显包含 `3.3.3.3/32` |  |  |  |
| 观测：协议状态面 / DUTA：`show ip ospf route` | 在 60s 内轮询，回显包含 `4.4.4.4/32` |  |  |  |
| 观测：协议状态面 / DUTA：`show ip ospf fast-reroute per-prefix` | 在 60s 内轮询，回显包含 `Protected by LFA`，且其后的保护前缀计数为大于 0 的整数 |  |  |  |
| 观测：协议状态面 / DUTA：`show ip ospf fast-reroute per-prefix` | 回显同时包含 `Area 0.0.0.0` 与 `Fast-reroute per-prefix`、`enabled`，且 `LFA prefixes` 与 `Protected by LFA` 的取值均为大于 0 的整数 |  |  |  |
| 观测：协议状态面 / DUTA：`show ip ospf fast-reroute per-prefix`（以 2s 间隔轮询，最多 15 次，总时长 30s） | `LFA prefixes` 数量 > 0，且 `Protected by LFA` 数量 = `LFA prefixes` 数量 |  |  |  |
| 观测：表项面 / DUTA：`show ip route 2.2.2.2` | 在 60s 内轮询，回显包含 `10.0.12.2,`、`via` |  |  |  |
| 观测：表项面 / DUTA：`show ip route 3.3.3.3` | 在 60s 内轮询，回显包含 `10.0.13.2,`、`via` |  |  |  |
| 观测：表项面 / DUTA：`show ip route 4.4.4.4` | 在 60s 内轮询，回显包含 `10.0.14.2,`、`via` |  |  |  |
| 观测：转发面 / DUTA：`ping 2.2.2.2` | 在 60s 内轮询，回显包含 `0% packet loss` |  |  |  |
| 观测：转发面 / DUTA：`ping 3.3.3.3` | 在 60s 内轮询，回显包含 `0% packet loss` |  |  |  |
| 观测：转发面 / DUTA：`ping 4.4.4.4` | 在 60s 内轮询，回显包含 `0% packet loss` |  |  |  |
| 观测：表项面 / DUTA：`show ip route 3.3.3.3` | 在 60s 内轮询，回显包含 `10.0.12.2, via` 或 `10.0.14.2, via` |  |  |  |
| 观测：协议状态面 / DUTA：`show ip ospf route` | 在 60s 内轮询，回显包含 `3.3.3.3/32`，且下一跳为 `via 10.0.12.2` 或 `via 10.0.14.2` |  |  |  |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
