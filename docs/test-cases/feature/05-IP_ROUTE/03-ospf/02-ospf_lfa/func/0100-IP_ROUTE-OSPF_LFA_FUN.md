# OSPF 邻居与路由稳定后反复使能和删除 LFA，协议状态与转发路径保持正常

## 1. 基本信息

- 用例编号：`0100`
- 用例标题：OSPF 邻居与路由稳定后反复使能和删除 LFA，协议状态与转发路径保持正常
- 所属特性 / 分组：`05-IP_ROUTE` / `03-ospf` / `02-ospf_lfa`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 支持 OSPF 逐前缀 LFA；拓扑后端：能建立两设备双链路 |
| 软件版本 | 支持本用例特性的软件版本，且接受 4.1 中全部命令 |
| License | 无 |
| 端口数量 | 每台 DUT 至少 3 个三层接口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
+--------+                   +--------+
|        |--PortA <=> PortA--|        |
|  DUTA  |                   |  DUTB  |
|        |--PortC <=> PortC--|        |
+--------+                   +--------+
```

| 设备 | 接口 | 对端设备 | 对端接口 |
| --- | --- | --- | --- |
| DUTA | PortA | DUTB | PortA |
| DUTA | PortC | DUTB | PortC |

## 3. 预置条件

### 3.1 初始状态

- 初始状态：DUT 接口处于默认二层状态；本用例涉及的 VLAN、VRF、协议进程、静态路由、ACL、QoS 对象及隧道均为空；本用例不使用测试仪端口；设备可通过管理网或带内口登录并进入全局配置模式。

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
interface PortC
no switchport
no shutdown
ip address 10.0.21.1/24
ip ospf network point-to-point
ip ospf cost 10
exit
interface PortD
no switchport
no shutdown
ip address 198.51.100.1/24
exit
interface loopback0
ip address 1.1.1.1/32
no shutdown
exit
router ospf
network 10.0.12.0/24 area 0
network 10.0.21.0/24 area 0
network 1.1.1.1/32 area 0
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
interface PortC
no switchport
no shutdown
ip address 10.0.21.2/24
ip ospf network point-to-point
ip ospf cost 10
exit
interface PortD
no switchport
no shutdown
ip address 203.0.113.1/24
exit
interface loopback0
ip address 2.2.2.2/32
no shutdown
exit
router ospf
network 10.0.12.0/24 area 0
network 10.0.21.0/24 area 0
network 203.0.113.0/24 area 0
network 2.2.2.2/32 area 0
exit
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 下发初始配置 | 按 4.1 在 DUTA、DUTB 下发配置 | 所有配置命令均被接受，无错误回显 |
| 基线 | 等待就绪并检查 | DUTA：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |
| 基线 | 等待就绪并检查 | DUTB：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |
| 基线 | 等待就绪并检查 | DUTA：`show ip route 203.0.113.2` | 在 90s 内轮询，回显包含 `10.0.12.2,`、`via` |
| 基线 | 等待就绪并检查 | DUTB：`show ip route 1.1.1.1` | 在 90s 内轮询，回显包含 `10.0.12.1,`、`via` |
| 基线 | 等待就绪并检查 | DUTA：`ping 2.2.2.2` | 在 60s 内轮询，回显包含 `0% packet loss` |
| 基线 | 等待就绪并检查 | DUTB：`ping 1.1.1.1` | 在 60s 内轮询，回显包含 `0% packet loss` |
| 基线 | 查询并校验 | DUTA：`show running-config \| include fast-reroute` | 回显不包含 `fast-reroute per-prefix enable` |
| 基线 | 查询并校验 | DUTA：`show ip ospf fast-reroute per-prefix` | 回显同时包含 `Area 0.0.0.0`；`Fast-reroute per-prefix`、`disabled` |
| 触发 | 下发触发/恢复配置 | DUTA：`router ospf；fast-reroute per-prefix enable；exit` | 命令均被接受，设备进入下一观测状态 |
| 观测 | 查询并校验 | DUTA：`show running-config \| include fast-reroute` | 回显包含 `fast-reroute per-prefix enable` |
| 观测 | 等待就绪并检查 | DUTA：`show ip ospf fast-reroute per-prefix` | 在 60s 内轮询，回显包含 `Fast-reroute per-prefix`、`enabled` |
| 观测 | 等待就绪并检查 | DUTA：`show ip ospf fast-reroute per-prefix` | 在 60s 内轮询，回显包含 `203.0.113.0/24`、`10.0.21.2` |
| 观测 | 等待就绪并检查 | DUTA：`show ip route 203.0.113.2` | 在 60s 内轮询，回显包含 `repair path: 10.0.21.2 via` |
| 观测 | 查询并校验 | DUTA：`show ip ospf neighbor` | 回显包含 `Full` |
| 观测 | 查询并校验 | DUTA：`show ip route 203.0.113.2` | 回显包含 `10.0.12.2,`、`via` |
| 观测 | 等待就绪并检查 | DUTA：`ping 2.2.2.2` | 在 60s 内轮询，回显包含 `0% packet loss` |
| 触发 | 下发触发/恢复配置 | DUTA：`router ospf；no fast-reroute per-prefix enable；exit` | 命令均被接受，设备进入下一观测状态 |
| 观测 | 查询并校验 | DUTA：`show running-config \| include fast-reroute` | 回显不包含 `fast-reroute per-prefix enable` |
| 观测 | 等待就绪并检查 | DUTA：`show ip ospf fast-reroute per-prefix` | 在 60s 内轮询，回显包含 `Fast-reroute per-prefix`、`disabled` |
| 观测 | 等待就绪并检查 | DUTA：`show ip route 203.0.113.2` | 在 60s 内轮询，回显不包含 `repair path:` |
| 观测 | 查询并校验 | DUTA：`show ip ospf neighbor` | 回显包含 `Full` |
| 观测 | 查询并校验 | DUTA：`show ip route 203.0.113.2` | 回显包含 `10.0.12.2,`、`via` |
| 观测 | 等待就绪并检查 | DUTA：`ping 2.2.2.2` | 在 60s 内轮询，回显包含 `0% packet loss` |
| 观测 | 等待就绪并检查 | DUTB：`show ip ospf neighbor` | 在 60s 内轮询，回显包含 `Full` |
| 观测 | 等待就绪并检查 | DUTB：`ping 1.1.1.1` | 在 60s 内轮询，回显包含 `0% packet loss` |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | DUTA：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |
| 协议状态面 | DUTB：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |
| 表项面 | DUTA：`show ip route 203.0.113.2` | 在 90s 内轮询，回显包含 `10.0.12.2,`、`via` |
| 表项面 | DUTB：`show ip route 1.1.1.1` | 在 90s 内轮询，回显包含 `10.0.12.1,`、`via` |
| 转发面 | DUTA：`ping 2.2.2.2` | 在 60s 内轮询，回显包含 `0% packet loss` |
| 转发面 | DUTB：`ping 1.1.1.1` | 在 60s 内轮询，回显包含 `0% packet loss` |
| 表项面 | DUTA：`show running-config \| include fast-reroute` | 回显不包含 `fast-reroute per-prefix enable` |
| 协议状态面 | DUTA：`show ip ospf fast-reroute per-prefix` | 回显同时包含 `Area 0.0.0.0`；`Fast-reroute per-prefix`、`disabled` |
| 表项面 | DUTA：`show running-config \| include fast-reroute` | 回显包含 `fast-reroute per-prefix enable` |
| 协议状态面 | DUTA：`show ip ospf fast-reroute per-prefix` | 在 60s 内轮询，回显包含 `Fast-reroute per-prefix`、`enabled` |
| 协议状态面 | DUTA：`show ip ospf fast-reroute per-prefix` | 在 60s 内轮询，回显包含 `203.0.113.0/24`、`10.0.21.2` |
| 表项面 | DUTA：`show ip route 203.0.113.2` | 在 60s 内轮询，回显包含 `repair path: 10.0.21.2 via` |
| 协议状态面 | DUTA：`show ip ospf neighbor` | 回显包含 `Full` |
| 表项面 | DUTA：`show ip route 203.0.113.2` | 回显包含 `10.0.12.2,`、`via` |
| 协议状态面 | DUTA：`show ip ospf fast-reroute per-prefix` | 在 60s 内轮询，回显包含 `Fast-reroute per-prefix`、`disabled` |
| 表项面 | DUTA：`show ip route 203.0.113.2` | 在 60s 内轮询，回显不包含 `repair path:` |
| 协议状态面 | DUTB：`show ip ospf neighbor` | 在 60s 内轮询，回显包含 `Full` |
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
interface PortC
no shutdown
no ip ospf cost
no ip ospf network
no ip address
switchport
exit
interface PortD
no shutdown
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
interface PortC
no shutdown
no ip ospf cost
no ip ospf network
no ip address
switchport
exit
interface PortD
no shutdown
no ip address
switchport
exit
no interface loopback0
end
```

清理后检查：

- 在 DUTA、DUTB 执行 `show running-config`，确认 4.1 与 4.2 中新增的配置对象均已删除，残留对象数 = 0。
- 清理命令返回成功，无 `% Invalid input`、`% Incomplete command` 等错误回显。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 步骤：基线 / 下发初始配置 | 所有配置命令均被接受，无错误回显 |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `Full` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `Full` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `10.0.12.2,`、`via` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `10.0.12.1,`、`via` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `0% packet loss` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `0% packet loss` |  |  |  |
| 步骤：基线 / 查询并校验 | 回显不包含 `fast-reroute per-prefix enable` |  |  |  |
| 步骤：基线 / 查询并校验 | 回显同时包含 `Area 0.0.0.0`；`Fast-reroute per-prefix`、`disabled` |  |  |  |
| 步骤：触发 / 下发触发/恢复配置 | 命令均被接受，设备进入下一观测状态 |  |  |  |
| 步骤：观测 / 查询并校验 | 回显包含 `fast-reroute per-prefix enable` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `Fast-reroute per-prefix`、`enabled` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `203.0.113.0/24`、`10.0.21.2` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `repair path: 10.0.21.2 via` |  |  |  |
| 步骤：观测 / 查询并校验 | 回显包含 `Full` |  |  |  |
| 步骤：观测 / 查询并校验 | 回显包含 `10.0.12.2,`、`via` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `0% packet loss` |  |  |  |
| 步骤：触发 / 下发触发/恢复配置 | 命令均被接受，设备进入下一观测状态 |  |  |  |
| 步骤：观测 / 查询并校验 | 回显不包含 `fast-reroute per-prefix enable` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `Fast-reroute per-prefix`、`disabled` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 60s 内轮询，回显不包含 `repair path:` |  |  |  |
| 步骤：观测 / 查询并校验 | 回显包含 `Full` |  |  |  |
| 步骤：观测 / 查询并校验 | 回显包含 `10.0.12.2,`、`via` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `0% packet loss` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `Full` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `0% packet loss` |  |  |  |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 观测：协议状态面 / DUTA：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |  |  |  |
| 观测：协议状态面 / DUTB：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |  |  |  |
| 观测：表项面 / DUTA：`show ip route 203.0.113.2` | 在 90s 内轮询，回显包含 `10.0.12.2,`、`via` |  |  |  |
| 观测：表项面 / DUTB：`show ip route 1.1.1.1` | 在 90s 内轮询，回显包含 `10.0.12.1,`、`via` |  |  |  |
| 观测：转发面 / DUTA：`ping 2.2.2.2` | 在 60s 内轮询，回显包含 `0% packet loss` |  |  |  |
| 观测：转发面 / DUTB：`ping 1.1.1.1` | 在 60s 内轮询，回显包含 `0% packet loss` |  |  |  |
| 观测：表项面 / DUTA：`show running-config \| include fast-reroute` | 回显不包含 `fast-reroute per-prefix enable` |  |  |  |
| 观测：协议状态面 / DUTA：`show ip ospf fast-reroute per-prefix` | 回显同时包含 `Area 0.0.0.0`；`Fast-reroute per-prefix`、`disabled` |  |  |  |
| 观测：表项面 / DUTA：`show running-config \| include fast-reroute` | 回显包含 `fast-reroute per-prefix enable` |  |  |  |
| 观测：协议状态面 / DUTA：`show ip ospf fast-reroute per-prefix` | 在 60s 内轮询，回显包含 `Fast-reroute per-prefix`、`enabled` |  |  |  |
| 观测：协议状态面 / DUTA：`show ip ospf fast-reroute per-prefix` | 在 60s 内轮询，回显包含 `203.0.113.0/24`、`10.0.21.2` |  |  |  |
| 观测：表项面 / DUTA：`show ip route 203.0.113.2` | 在 60s 内轮询，回显包含 `repair path: 10.0.21.2 via` |  |  |  |
| 观测：协议状态面 / DUTA：`show ip ospf neighbor` | 回显包含 `Full` |  |  |  |
| 观测：表项面 / DUTA：`show ip route 203.0.113.2` | 回显包含 `10.0.12.2,`、`via` |  |  |  |
| 观测：协议状态面 / DUTA：`show ip ospf fast-reroute per-prefix` | 在 60s 内轮询，回显包含 `Fast-reroute per-prefix`、`disabled` |  |  |  |
| 观测：表项面 / DUTA：`show ip route 203.0.113.2` | 在 60s 内轮询，回显不包含 `repair path:` |  |  |  |
| 观测：协议状态面 / DUTB：`show ip ospf neighbor` | 在 60s 内轮询，回显包含 `Full` |  |  |  |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
