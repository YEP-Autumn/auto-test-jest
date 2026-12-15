# 测试BGP多实例VPNv4地址族

## 1. 基本信息

- 用例编号：`0160`
- 用例标题：测试BGP多实例VPNv4地址族
- 所属特性 / 分组：`05-IP_ROUTE` / `07-bgp` / `01-bgp_multiple_instance`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`mpls`；表项、实例或邻居数满足用例要求 |
| 软件版本 | 支持本用例特性的软件版本，且接受 4.1 中全部命令 |
| License | 支持BGP多实例相关命令 |
| 端口数量 | 至少 4 个可配置接口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
+--------+                   +--------+
|  DUTA  |--PortA <=> PortA--|  DUTB  |--PortB--+
+--------+                   +--------+         |
                                                |
+--------+                   +--------+         |
|  DUTD  |--PortA <=> PortA--|  DUTC  |--PortB--+
+--------+                   +--------+
```

| 设备 | 接口 | 对端设备 | 对端接口 |
| --- | --- | --- | --- |
| DUTA | PortA | DUTB | PortA |
| DUTB | PortB | DUTC | PortB |
| DUTD | PortA | DUTC | PortA |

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
ip address 2.2.2.1/24
exit
interface loopback0
ip address 4.4.4.4/32
exit
router rip
network 2.2.2.0/24
redistribute connected
end
```

DUTB：

```text
configure terminal
ip vrf vpn1
rd 1:1
route-target both 1:1
exit
interface PortB
no switchport
label-switching
ip address 1.1.1.1/24
enable-ldp
exit
interface PortA
no switchport
ip vrf forwarding vpn1
ip address 2.2.2.2/24
exit
interface loopback0
ip address 5.5.5.5/32
exit
router ospf
redistribute connected
network 1.1.1.0/24 area 0
exit
router rip
address-family ipv4 vrf vpn1
network 2.2.2.0/24
redistribute bgp
exit-address-family
exit
router bgp 1
exit
router bgp 2 view test
neighbor 6.6.6.6 remote-as 2
neighbor 6.6.6.6 update-source loopback0
address-family vpnv4 unicast
neighbor 6.6.6.6 activate
neighbor 6.6.6.6 send-community both
exit-address-family
address-family ipv4 vrf vpn1
redistribute connected
redistribute rip
exit-address-family
exit
router ldp
router-id 5.5.5.5
end
```

DUTC：

```text
configure terminal
ip vrf vpn1
rd 1:1
route-target both 1:1
exit
interface PortB
no switchport
label-switching
ip address 1.1.1.2/24
enable-ldp
exit
interface PortA
no switchport
ip vrf forwarding vpn1
ip address 3.3.3.3/24
exit
interface loopback0
ip address 6.6.6.6/32
exit
router ospf
redistribute connected
network 1.1.1.0/24 area 0
exit
router rip
address-family ipv4 vrf vpn1
network 3.3.3.0/24
redistribute bgp
exit-address-family
exit
router bgp 1
exit
router bgp 2 view test
neighbor 5.5.5.5 remote-as 2
neighbor 5.5.5.5 update-source loopback0
address-family vpnv4 unicast
neighbor 5.5.5.5 activate
neighbor 5.5.5.5 send-community both
exit-address-family
address-family ipv4 vrf vpn1
redistribute connected
redistribute rip
exit-address-family
exit
router ldp
router-id 6.6.6.6
end
```

DUTD：

```text
configure terminal
interface PortA
no switchport
ip address 3.3.3.4/24
exit
interface loopback0
ip address 7.7.7.7/32
exit
router rip
network 3.3.3.0/24
redistribute connected
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 下发初始配置 | 按 4.1 在 DUTA、DUTB、DUTC、DUTD 下发配置 | 所有配置命令均被接受，无错误回显 |
| 基线 | 等待就绪并检查 | DUTB：`show ip route` | 在 60s 内轮询，回显包含 `O E2 6.6.6.6/32` |
| 基线 | 等待就绪并检查 | DUTC：`show ip route` | 在 60s 内轮询，回显包含 `O E2 5.5.5.5/32` |
| 触发 | 下发触发/恢复配置 | DUTB：`clear bgp view test *` | 命令均被接受，设备进入下一观测状态 |
| 触发 | 下发触发/恢复配置 | DUTC：`clear bgp view test *` | 命令均被接受，设备进入下一观测状态 |
| 触发 | 下发触发/恢复配置 | DUTB：`clear ldp session *` | 命令均被接受，设备进入下一观测状态 |
| 触发 | 下发触发/恢复配置 | DUTC：`clear ldp session *` | 命令均被接受，设备进入下一观测状态 |
| 观测 | 等待就绪并检查 | DUTA：`show ip route` | 在 120s 内轮询，回显包含 `R`、`7.7.7.7/32` |
| 观测 | 等待就绪并检查 | DUTD：`show ip route` | 在 120s 内轮询，回显包含 `R`、`4.4.4.4/32` |
| 观测 | 等待就绪并检查 | DUTB：`show ldp session` | 在 120s 内轮询，回显包含 `OPERATIONAL` |
| 观测 | 等待就绪并检查 | DUTC：`show ldp session` | 在 120s 内轮询，回显包含 `OPERATIONAL` |
| 观测 | 查询并校验 | DUTA：`ping 7.7.7.7` | 回显包含 `0% packet loss` |
| 观测 | 查询并校验 | DUTD：`ping 4.4.4.4` | 回显包含 `0% packet loss` |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 表项面 | DUTB：`show ip route` | 在 60s 内轮询，回显包含 `O E2 6.6.6.6/32` |
| 表项面 | DUTC：`show ip route` | 在 60s 内轮询，回显包含 `O E2 5.5.5.5/32` |
| 表项面 | DUTA：`show ip route` | 在 120s 内轮询，回显包含 `R`、`7.7.7.7/32` |
| 表项面 | DUTD：`show ip route` | 在 120s 内轮询，回显包含 `R`、`4.4.4.4/32` |
| 协议状态面 | DUTB：`show ldp session` | 在 120s 内轮询，回显包含 `OPERATIONAL` |
| 协议状态面 | DUTC：`show ldp session` | 在 120s 内轮询，回显包含 `OPERATIONAL` |
| 转发面 | DUTA：`ping 7.7.7.7` | 回显包含 `0% packet loss` |
| 转发面 | DUTD：`ping 4.4.4.4` | 回显包含 `0% packet loss` |
| 恢复 / 资源面 | 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

DUTA：

```text
configure terminal
interface PortA
switchport
exit
no interface loopback0
no router rip
end
```

DUTB：

```text
configure terminal
no ip vrf vpn1
interface PortB
switchport
disable-ldp
exit
interface PortA
switchport
exit
no interface loopback 0
no router ospf
no router rip
no router bgp 1
no router bgp 2 view test
no router ldp
end
```

DUTC：

```text
configure terminal
no ip vrf vpn1
interface PortB
switchport
disable-ldp
exit
interface PortA
switchport
exit
no interface loopback 0
no router ospf
no router rip
no router bgp 1
no router bgp 2 view test
no router ldp
end
```

DUTD：

```text
configure terminal
interface PortA
switchport
exit
no interface loopback0
no router rip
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
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `O E2 6.6.6.6/32` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `O E2 5.5.5.5/32` |  |  |  |
| 步骤：触发 / 下发触发/恢复配置 | 命令均被接受，设备进入下一观测状态 |  |  |  |
| 步骤：触发 / 下发触发/恢复配置 | 命令均被接受，设备进入下一观测状态 |  |  |  |
| 步骤：触发 / 下发触发/恢复配置 | 命令均被接受，设备进入下一观测状态 |  |  |  |
| 步骤：触发 / 下发触发/恢复配置 | 命令均被接受，设备进入下一观测状态 |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 120s 内轮询，回显包含 `R`、`7.7.7.7/32` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 120s 内轮询，回显包含 `R`、`4.4.4.4/32` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 120s 内轮询，回显包含 `OPERATIONAL` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 120s 内轮询，回显包含 `OPERATIONAL` |  |  |  |
| 步骤：观测 / 查询并校验 | 回显包含 `0% packet loss` |  |  |  |
| 步骤：观测 / 查询并校验 | 回显包含 `0% packet loss` |  |  |  |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 观测：表项面 / DUTB：`show ip route` | 在 60s 内轮询，回显包含 `O E2 6.6.6.6/32` |  |  |  |
| 观测：表项面 / DUTC：`show ip route` | 在 60s 内轮询，回显包含 `O E2 5.5.5.5/32` |  |  |  |
| 观测：表项面 / DUTA：`show ip route` | 在 120s 内轮询，回显包含 `R`、`7.7.7.7/32` |  |  |  |
| 观测：表项面 / DUTD：`show ip route` | 在 120s 内轮询，回显包含 `R`、`4.4.4.4/32` |  |  |  |
| 观测：协议状态面 / DUTB：`show ldp session` | 在 120s 内轮询，回显包含 `OPERATIONAL` |  |  |  |
| 观测：协议状态面 / DUTC：`show ldp session` | 在 120s 内轮询，回显包含 `OPERATIONAL` |  |  |  |
| 观测：转发面 / DUTA：`ping 7.7.7.7` | 回显包含 `0% packet loss` |  |  |  |
| 观测：转发面 / DUTD：`ping 4.4.4.4` | 回显包含 `0% packet loss` |  |  |  |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
