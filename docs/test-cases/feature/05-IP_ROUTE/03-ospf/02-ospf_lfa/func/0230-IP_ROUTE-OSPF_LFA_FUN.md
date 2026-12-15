# RFC 6571 Figure 5 Extended U 中 C1/C2 通过隧道形成逻辑邻居并保持 LFA 覆盖

## 1. 基本信息

- 用例编号：`0230`
- 用例标题：RFC 6571 Figure 5 Extended U 中 C1/C2 通过隧道形成逻辑邻居并保持 LFA 覆盖
- 所属特性 / 分组：`05-IP_ROUTE` / `03-ospf` / `02-ospf_lfa`
- 级别：P2
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default`；支持本用例所需端口与特性 |
| 软件版本 | 支持 `fast-reroute per-prefix enable` |
| License | 无 |
| 端口数量 | C2、A1、A2 各 5 个三层接口，其余 2～3 个 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
+----------+                                      +----------+
|   DUTE   |-----------PortB <=> PortB------------|   DUTF   |
+--+-----+-+                                      +--+-----+-+
   |     |                                           |     |
 PortA PortC                                       PortC PortA
   |     |                                           |     |
   |     |                                           |     |
   |     |          +----------+                     |     |
   |     +---PortA--|   DUTI   |--PortB--------------+     |
   |                +----------+                           |
   |                                                       |
   +-------------------------------------------------+     |
                                                     |     |
   +----------------------------------+              |     |
   |                                  |              |     |
 PortC                                |            PortD  PortE
   |                                  |              |     |
+--+-------+                          |           +--+-----+-+
|   DUTA   |             +------------X----PortB--|   DUTB   |
+--+-------+             |            |           +--------+-+
   |                     |            |                    |
 PortB                   |            |                  PortC
   |     +---------------+            +--------------+     |
   |     |                                           |     |
 PortA PortB                                       PortA PortB
   |     |                                           |     |
+--+-----+--+                                     +--+-----+---+
|           |-------------PortC <=> PortC---------|            |
|    DUTC   |                                     |    DUTD    |
|           |--PortE-----+                        |            |
+--+--------+            |                        +--+-------+-+
   |                     |                           |      |
 PortD                   |                         PortD  PortE
   |       +-------------X---------------------------+       |
   |       |             |                                   |
 PortA   PortB           |                                 PortB
   |       |             |                                   |
+--+-------+-+           |                        +----------+-+
|    DUTG    |           +-----------------PortA--|    DUTH    |
+------------+                                    +------------+
```

| 设备 | 接口 | 对端设备 | 对端接口 |
| --- | --- | --- | --- |
| DUTA | PortB | DUTC | PortA |
| DUTA | PortC | DUTD | PortA |
| DUTB | PortB | DUTC | PortB |
| DUTB | PortC | DUTD | PortB |
| DUTB | PortD | DUTE | PortA |
| DUTB | PortE | DUTF | PortA |
| DUTC | PortC | DUTD | PortC |
| DUTC | PortD | DUTG | PortA |
| DUTC | PortE | DUTH | PortA |
| DUTD | PortD | DUTG | PortB |
| DUTD | PortE | DUTH | PortB |
| DUTE | PortB | DUTF | PortB |
| DUTE | PortC | DUTI | PortA |
| DUTF | PortC | DUTI | PortB |

## 3. 预置条件

### 3.1 初始状态

- 初始状态：DUT 接口处于默认二层状态；本用例涉及的 VLAN、VRF、协议进程、静态路由、ACL、QoS 对象及隧道均为空；测试仪端口（无）已按第 2 章拓扑连接；设备可通过管理网或带内口登录并进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
interface PortB
no switchport
ip address 10.1.3.1/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface PortC
no switchport
ip address 10.1.4.1/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface loopback0
ip address 10.255.0.1/32
exit
interface loopback1
ip address 192.0.2.1/32
exit
interface tunnel 1
tunnel mode gre
tunnel source loopback0
tunnel destination 10.255.0.2
ip address 10.100.0.1/24
ip ospf network point-to-point
ip ospf cost 1
exit
router ospf
router-id 10.255.0.1
network 10.1.3.0/24 area 0
network 10.1.4.0/24 area 0
network 10.100.0.0/24 area 0
network 10.255.0.1/32 area 0
network 192.0.2.1/32 area 0
fast-reroute per-prefix enable
exit
end
```

DUTB：

```text
configure terminal
interface PortB
no switchport
ip address 10.2.3.1/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface PortC
no switchport
ip address 10.2.4.1/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface PortD
no switchport
ip address 10.2.5.1/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface PortE
no switchport
ip address 10.2.6.1/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface loopback0
ip address 10.255.0.2/32
exit
interface loopback1
ip address 192.0.2.1/32
exit
interface tunnel 1
tunnel mode gre
tunnel source loopback0
tunnel destination 10.255.0.1
ip address 10.100.0.2/24
ip ospf network point-to-point
ip ospf cost 1
exit
router ospf
router-id 10.255.0.2
network 10.2.3.0/24 area 0
network 10.2.4.0/24 area 0
network 10.2.5.0/24 area 0
network 10.2.6.0/24 area 0
network 10.100.0.0/24 area 0
network 10.255.0.2/32 area 0
network 192.0.2.1/32 area 0
fast-reroute per-prefix enable
exit
end
```

DUTC：

```text
configure terminal
interface PortA
no switchport
ip address 10.1.3.2/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface PortB
no switchport
ip address 10.2.3.2/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface PortC
no switchport
ip address 10.3.4.1/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface PortD
no switchport
ip address 10.3.7.1/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface PortE
no switchport
ip address 10.3.8.1/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface loopback0
ip address 10.255.0.3/32
exit
router ospf
router-id 10.255.0.3
network 10.1.3.0/24 area 0
network 10.2.3.0/24 area 0
network 10.3.4.0/24 area 0
network 10.3.7.0/24 area 0
network 10.3.8.0/24 area 0
network 10.255.0.3/32 area 0
fast-reroute per-prefix enable
exit
end
```

DUTD：

```text
configure terminal
interface PortA
no switchport
ip address 10.1.4.2/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface PortB
no switchport
ip address 10.2.4.2/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface PortC
no switchport
ip address 10.3.4.2/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface PortD
no switchport
ip address 10.4.7.1/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface PortE
no switchport
ip address 10.4.8.1/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface loopback0
ip address 10.255.0.4/32
exit
router ospf
router-id 10.255.0.4
network 10.1.4.0/24 area 0
network 10.2.4.0/24 area 0
network 10.3.4.0/24 area 0
network 10.4.7.0/24 area 0
network 10.4.8.0/24 area 0
network 10.255.0.4/32 area 0
fast-reroute per-prefix enable
exit
end
```

DUTE：

```text
configure terminal
interface PortA
no switchport
ip address 10.2.5.2/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface PortB
no switchport
ip address 10.5.6.1/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface PortC
no switchport
ip address 10.5.9.1/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface loopback0
ip address 10.255.0.5/32
exit
router ospf
router-id 10.255.0.5
network 10.2.5.0/24 area 0
network 10.5.6.0/24 area 0
network 10.5.9.0/24 area 0
network 10.255.0.5/32 area 0
fast-reroute per-prefix enable
exit
end
```

DUTF：

```text
configure terminal
interface PortA
no switchport
ip address 10.2.6.2/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface PortB
no switchport
ip address 10.5.6.2/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface PortC
no switchport
ip address 10.6.9.1/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface loopback0
ip address 10.255.0.6/32
exit
router ospf
router-id 10.255.0.6
network 10.2.6.0/24 area 0
network 10.5.6.0/24 area 0
network 10.6.9.0/24 area 0
network 10.255.0.6/32 area 0
fast-reroute per-prefix enable
exit
end
```

DUTG：

```text
configure terminal
interface PortA
no switchport
ip address 10.3.7.2/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface PortB
no switchport
ip address 10.4.7.2/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface loopback0
ip address 10.255.0.7/32
exit
router ospf
router-id 10.255.0.7
network 10.3.7.0/24 area 0
network 10.4.7.0/24 area 0
network 10.255.0.7/32 area 0
fast-reroute per-prefix enable
exit
end
```

DUTH：

```text
configure terminal
interface PortA
no switchport
ip address 10.3.8.2/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface PortB
no switchport
ip address 10.4.8.2/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface loopback0
ip address 10.255.0.8/32
exit
router ospf
router-id 10.255.0.8
network 10.3.8.0/24 area 0
network 10.4.8.0/24 area 0
network 10.255.0.8/32 area 0
fast-reroute per-prefix enable
exit
end
```

DUTI：

```text
configure terminal
interface PortA
no switchport
ip address 10.5.9.2/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface PortB
no switchport
ip address 10.6.9.2/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface loopback0
ip address 10.255.0.9/32
exit
router ospf
router-id 10.255.0.9
network 10.5.9.0/24 area 0
network 10.6.9.0/24 area 0
network 10.255.0.9/32 area 0
fast-reroute per-prefix enable
exit
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 下发初始配置 | 按 4.1 在 DUTA、DUTB、DUTC、DUTD、DUTE、DUTF、DUTG、DUTH、DUTI 下发配置 | 所有配置命令均被接受，无错误回显 |
| 基线 | 等待就绪并检查 | DUTA：`show ip ospf neighbor` | 在 150s 内轮询，回显包含 `Full` |
| 基线 | 等待就绪并检查 | DUTB：`show ip ospf neighbor` | 在 150s 内轮询，回显包含 `Full` |
| 基线 | 等待就绪并检查 | DUTC：`show ip ospf neighbor` | 在 150s 内轮询，回显包含 `Full` |
| 基线 | 等待就绪并检查 | DUTD：`show ip ospf neighbor` | 在 150s 内轮询，回显包含 `Full` |
| 基线 | 等待就绪并检查 | DUTE：`show ip ospf neighbor` | 在 150s 内轮询，回显包含 `Full` |
| 基线 | 等待就绪并检查 | DUTF：`show ip ospf neighbor` | 在 150s 内轮询，回显包含 `Full` |
| 基线 | 等待就绪并检查 | DUTG：`show ip ospf neighbor` | 在 150s 内轮询，回显包含 `Full` |
| 基线 | 等待就绪并检查 | DUTH：`show ip ospf neighbor` | 在 150s 内轮询，回显包含 `Full` |
| 基线 | 等待就绪并检查 | DUTI：`show ip ospf neighbor` | 在 150s 内轮询，回显包含 `Full` |
| 基线 | 等待就绪并检查 | DUTA：`show ip ospf neighbor` | 在 150s 内轮询，回显同一行依次包含 `10.255.0.2`、整数与 `Full` |
| 基线 | 等待就绪并检查 | DUTB：`show ip ospf neighbor` | 在 150s 内轮询，回显同一行依次包含 `10.255.0.1`、整数与 `Full` |
| 基线 | 等待就绪并检查 | DUTA：`ping 10.100.0.2` | 在 90s 内轮询，回显包含 `0% packet loss` |
| 基线 | 等待就绪并检查 | DUTG：`show ip ospf neighbor` | 在 150s 内轮询，回显同一行依次包含 `10.255.0.3`、整数与 `Full` |
| 基线 | 等待就绪并检查 | DUTG：`show ip ospf neighbor` | 在 150s 内轮询，回显同一行依次包含 `10.255.0.4`、整数与 `Full` |
| 基线 | 等待就绪并检查 | DUTG：`show ip route 192.0.2.1` | 在 90s 内轮询，回显包含 `192.0.2.1/32` |
| 基线 | 等待就绪并检查 | DUTG：`show ip route 192.0.2.1` | 在 60s 内轮询，回显包含 `10.3.7.1,`、`via` |
| 基线 | 等待就绪并检查 | DUTG：`show ip route 192.0.2.1` | 在 60s 内轮询，回显包含 `10.4.7.1,`、`via` |
| 基线 | 等待就绪并检查 | DUTG：`ping 192.0.2.1` | 在 60s 内轮询，回显包含 `0% packet loss` |
| 基线 | 等待就绪并检查 | DUTG：`show ip ospf fast-reroute per-prefix` | 在 90s 内轮询，回显包含 `Calculation` 与 `runs`，且 `Calculation` 后的运行次数为大于 0 的整数 |
| 基线 | 等待就绪并检查 | DUTG：`show ip ospf fast-reroute per-prefix` | 在 90s 内轮询，回显包含 `Protected by LFA`，且其后的保护前缀计数为大于 0 的整数 |
| 触发 | 下发触发/恢复配置 | DUTG：`interface PortA；shutdown` | 命令均被接受，设备进入下一观测状态 |
| 观测 | 等待就绪并检查 | DUTG：`show ip route 192.0.2.1` | 在 90s 内轮询，回显包含 `10.4.7.1,`、`via` |
| 观测 | 等待就绪并检查 | DUTG：`ping 192.0.2.1` | 在 60s 内轮询，回显包含 `0% packet loss` |
| 恢复 | 下发触发/恢复配置 | DUTG：`interface PortA；no shutdown` | 命令均被接受，设备进入下一观测状态 |
| 观测 | 等待就绪并检查 | DUTG：`show ip route 192.0.2.1` | 在 90s 内轮询，回显包含 `10.3.7.1,`、`via` |
| 观测 | 等待就绪并检查 | DUTG：`show ip ospf fast-reroute per-prefix` | 在 60s 内轮询，回显包含 `Protected by LFA`，且其后的保护前缀计数为大于 0 的整数 |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | DUTA：`show ip ospf neighbor` | 在 150s 内轮询，回显包含 `Full` |
| 协议状态面 | DUTB：`show ip ospf neighbor` | 在 150s 内轮询，回显包含 `Full` |
| 协议状态面 | DUTC：`show ip ospf neighbor` | 在 150s 内轮询，回显包含 `Full` |
| 协议状态面 | DUTD：`show ip ospf neighbor` | 在 150s 内轮询，回显包含 `Full` |
| 协议状态面 | DUTE：`show ip ospf neighbor` | 在 150s 内轮询，回显包含 `Full` |
| 协议状态面 | DUTF：`show ip ospf neighbor` | 在 150s 内轮询，回显包含 `Full` |
| 协议状态面 | DUTG：`show ip ospf neighbor` | 在 150s 内轮询，回显包含 `Full` |
| 协议状态面 | DUTH：`show ip ospf neighbor` | 在 150s 内轮询，回显包含 `Full` |
| 协议状态面 | DUTI：`show ip ospf neighbor` | 在 150s 内轮询，回显包含 `Full` |
| 协议状态面 | DUTA：`show ip ospf neighbor` | 在 150s 内轮询，回显同一行依次包含 `10.255.0.2`、整数与 `Full` |
| 协议状态面 | DUTB：`show ip ospf neighbor` | 在 150s 内轮询，回显同一行依次包含 `10.255.0.1`、整数与 `Full` |
| 转发面 | DUTA：`ping 10.100.0.2` | 在 90s 内轮询，回显包含 `0% packet loss` |
| 协议状态面 | DUTG：`show ip ospf neighbor` | 在 150s 内轮询，回显同一行依次包含 `10.255.0.3`、整数与 `Full` |
| 协议状态面 | DUTG：`show ip ospf neighbor` | 在 150s 内轮询，回显同一行依次包含 `10.255.0.4`、整数与 `Full` |
| 表项面 | DUTG：`show ip route 192.0.2.1` | 在 90s 内轮询，回显包含 `192.0.2.1/32` |
| 表项面 | DUTG：`show ip route 192.0.2.1` | 在 60s 内轮询，回显包含 `10.3.7.1,`、`via` |
| 表项面 | DUTG：`show ip route 192.0.2.1` | 在 60s 内轮询，回显包含 `10.4.7.1,`、`via` |
| 转发面 | DUTG：`ping 192.0.2.1` | 在 60s 内轮询，回显包含 `0% packet loss` |
| 协议状态面 | DUTG：`show ip ospf fast-reroute per-prefix` | 在 90s 内轮询，回显包含 `Calculation` 与 `runs`，且 `Calculation` 后的运行次数为大于 0 的整数 |
| 协议状态面 | DUTG：`show ip ospf fast-reroute per-prefix` | 在 90s 内轮询，回显包含 `Protected by LFA`，且其后的保护前缀计数为大于 0 的整数 |
| 表项面 | DUTG：`show ip route 192.0.2.1` | 在 90s 内轮询，回显包含 `10.4.7.1,`、`via` |
| 表项面 | DUTG：`show ip route 192.0.2.1` | 在 90s 内轮询，回显包含 `10.3.7.1,`、`via` |
| 协议状态面 | DUTG：`show ip ospf fast-reroute per-prefix` | 在 60s 内轮询，回显包含 `Protected by LFA`，且其后的保护前缀计数为大于 0 的整数 |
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
no interface tunnel 1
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
no interface loopback1
end
```

DUTB：

```text
configure terminal
no router ospf
no interface tunnel 1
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
interface PortD
no shutdown
no ip ospf cost
no ip ospf network
no ip address
switchport
exit
interface PortE
no shutdown
no ip ospf cost
no ip ospf network
no ip address
switchport
exit
no interface loopback0
no interface loopback1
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
interface PortD
no shutdown
no ip ospf cost
no ip ospf network
no ip address
switchport
exit
interface PortE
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
interface PortD
no shutdown
no ip ospf cost
no ip ospf network
no ip address
switchport
exit
interface PortE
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

DUTG：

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

DUTH：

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

DUTI：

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

- 在 DUTA、DUTB、DUTC、DUTD、DUTE、DUTF、DUTG、DUTH、DUTI 执行 `show running-config`，确认 4.1 与 4.2 中新增的配置对象均已删除，残留对象数 = 0。
- 清理命令返回成功，无 `% Invalid input`、`% Incomplete command` 等错误回显。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 步骤：基线 / 下发初始配置 | 所有配置命令均被接受，无错误回显 |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 150s 内轮询，回显包含 `Full` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 150s 内轮询，回显包含 `Full` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 150s 内轮询，回显包含 `Full` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 150s 内轮询，回显包含 `Full` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 150s 内轮询，回显包含 `Full` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 150s 内轮询，回显包含 `Full` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 150s 内轮询，回显包含 `Full` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 150s 内轮询，回显包含 `Full` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 150s 内轮询，回显包含 `Full` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 150s 内轮询，回显同一行依次包含 `10.255.0.2`、整数与 `Full` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 150s 内轮询，回显同一行依次包含 `10.255.0.1`、整数与 `Full` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `0% packet loss` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 150s 内轮询，回显同一行依次包含 `10.255.0.3`、整数与 `Full` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 150s 内轮询，回显同一行依次包含 `10.255.0.4`、整数与 `Full` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `192.0.2.1/32` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `10.3.7.1,`、`via` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `10.4.7.1,`、`via` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `0% packet loss` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `Calculation` 与 `runs`，且 `Calculation` 后的运行次数为大于 0 的整数 |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `Protected by LFA`，且其后的保护前缀计数为大于 0 的整数 |  |  |  |
| 步骤：触发 / 下发触发/恢复配置 | 命令均被接受，设备进入下一观测状态 |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `10.4.7.1,`、`via` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `0% packet loss` |  |  |  |
| 步骤：恢复 / 下发触发/恢复配置 | 命令均被接受，设备进入下一观测状态 |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `10.3.7.1,`、`via` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `Protected by LFA`，且其后的保护前缀计数为大于 0 的整数 |  |  |  |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 观测：协议状态面 / DUTA：`show ip ospf neighbor` | 在 150s 内轮询，回显包含 `Full` |  |  |  |
| 观测：协议状态面 / DUTB：`show ip ospf neighbor` | 在 150s 内轮询，回显包含 `Full` |  |  |  |
| 观测：协议状态面 / DUTC：`show ip ospf neighbor` | 在 150s 内轮询，回显包含 `Full` |  |  |  |
| 观测：协议状态面 / DUTD：`show ip ospf neighbor` | 在 150s 内轮询，回显包含 `Full` |  |  |  |
| 观测：协议状态面 / DUTE：`show ip ospf neighbor` | 在 150s 内轮询，回显包含 `Full` |  |  |  |
| 观测：协议状态面 / DUTF：`show ip ospf neighbor` | 在 150s 内轮询，回显包含 `Full` |  |  |  |
| 观测：协议状态面 / DUTG：`show ip ospf neighbor` | 在 150s 内轮询，回显包含 `Full` |  |  |  |
| 观测：协议状态面 / DUTH：`show ip ospf neighbor` | 在 150s 内轮询，回显包含 `Full` |  |  |  |
| 观测：协议状态面 / DUTI：`show ip ospf neighbor` | 在 150s 内轮询，回显包含 `Full` |  |  |  |
| 观测：协议状态面 / DUTA：`show ip ospf neighbor` | 在 150s 内轮询，回显同一行依次包含 `10.255.0.2`、整数与 `Full` |  |  |  |
| 观测：协议状态面 / DUTB：`show ip ospf neighbor` | 在 150s 内轮询，回显同一行依次包含 `10.255.0.1`、整数与 `Full` |  |  |  |
| 观测：转发面 / DUTA：`ping 10.100.0.2` | 在 90s 内轮询，回显包含 `0% packet loss` |  |  |  |
| 观测：协议状态面 / DUTG：`show ip ospf neighbor` | 在 150s 内轮询，回显同一行依次包含 `10.255.0.3`、整数与 `Full` |  |  |  |
| 观测：协议状态面 / DUTG：`show ip ospf neighbor` | 在 150s 内轮询，回显同一行依次包含 `10.255.0.4`、整数与 `Full` |  |  |  |
| 观测：表项面 / DUTG：`show ip route 192.0.2.1` | 在 90s 内轮询，回显包含 `192.0.2.1/32` |  |  |  |
| 观测：表项面 / DUTG：`show ip route 192.0.2.1` | 在 60s 内轮询，回显包含 `10.3.7.1,`、`via` |  |  |  |
| 观测：表项面 / DUTG：`show ip route 192.0.2.1` | 在 60s 内轮询，回显包含 `10.4.7.1,`、`via` |  |  |  |
| 观测：转发面 / DUTG：`ping 192.0.2.1` | 在 60s 内轮询，回显包含 `0% packet loss` |  |  |  |
| 观测：协议状态面 / DUTG：`show ip ospf fast-reroute per-prefix` | 在 90s 内轮询，回显包含 `Calculation` 与 `runs`，且 `Calculation` 后的运行次数为大于 0 的整数 |  |  |  |
| 观测：协议状态面 / DUTG：`show ip ospf fast-reroute per-prefix` | 在 90s 内轮询，回显包含 `Protected by LFA`，且其后的保护前缀计数为大于 0 的整数 |  |  |  |
| 观测：表项面 / DUTG：`show ip route 192.0.2.1` | 在 90s 内轮询，回显包含 `10.4.7.1,`、`via` |  |  |  |
| 观测：表项面 / DUTG：`show ip route 192.0.2.1` | 在 90s 内轮询，回显包含 `10.3.7.1,`、`via` |  |  |  |
| 观测：协议状态面 / DUTG：`show ip ospf fast-reroute per-prefix` | 在 60s 内轮询，回显包含 `Protected by LFA`，且其后的保护前缀计数为大于 0 的整数 |  |  |  |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
