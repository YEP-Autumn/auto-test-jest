# 测试bgp多实例 ebgp underlay 叠加 ibgp evpn路由

## 1. 基本信息

- 用例编号：`0170`
- 用例标题：测试bgp多实例 ebgp underlay 叠加 ibgp evpn路由
- 所属特性 / 分组：`05-IP_ROUTE` / `07-bgp` / `01-bgp_multiple_instance`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default`；表项、实例或邻居数满足用例要求 |
| 软件版本 | 支持本用例特性的软件版本，且接受 4.1 中全部命令 |
| License | 支持BGP多实例相关命令 |
| 端口数量 | 至少 4 个可配置接口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
+--------+                   +--------+
|        |--PortA <=> PortA--|        |
|  DUTA  |                   |  DUTB  |--PortB--+
|        |--PortC <=> PortC--|        |         |
+--------+                   +--------+         |
                                                |
                                   +--------+   |
                                   |  DUTC  |-PortB
                                   +--------+
```

| 设备 | 接口 | 对端设备 | 对端接口 |
| --- | --- | --- | --- |
| DUTA | PortA | DUTB | PortA |
| DUTA | PortC | DUTB | PortC |
| DUTB | PortB | DUTC | PortB |

## 3. 预置条件

### 3.1 初始状态

- 初始状态：DUT 接口处于默认二层状态；本用例涉及的 VLAN、VRF、协议进程、静态路由、ACL、QoS 对象及隧道均为空；本用例不使用测试仪端口；设备可通过管理网或带内口登录并进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
ip vrf v1
rd 1000:1
route-target both 100:1000 evpn
vxlan vni 1000
exit
interface PortA
no switchport
vxlan uplink enable
ip address 1.1.1.1/24
exit
interface loopback0
ip address 10.10.10.10/32
exit
interface loopback1
ip vrf forwarding v1
ip address 10.1.1.1/32
exit
interface nve0
source eth-0-1
member vni 1000 associate-vrf
exit
evpn
exit
router bgp 65001
neighbor 1.1.1.2 remote-as 65000
network 1.1.1.0 mask 255.255.255.0
network 10.10.10.10 mask 255.255.255.255
exit
router bgp 64512 view 64512
neighbor 11.11.11.11 remote-as 64512
neighbor 11.11.11.11 update-source loopback0
address-family l2vpn evpn
neighbor 11.11.11.11 activate
neighbor 11.11.11.11 send-community both
exit-address-family
address-family ipv4 vrf v1
advertise l2vpn evpn
redistribute connected
exit-address-family
end
```

DUTB：

```text
configure terminal
interface PortA
no switchport
ip address 1.1.1.2/24
exit
interface PortB
no switchport
ip address 2.2.2.2/24
exit
router bgp 65000
neighbor 1.1.1.1 remote-as 65001
neighbor 2.2.2.1 remote-as 65002
end
```

DUTC：

```text
configure terminal
ip vrf v1
rd 1000:2
route-target both 100:1000 evpn
vxlan vni 1000
exit
interface PortB
no switchport
vxlan uplink enable
ip address 2.2.2.1/24
exit
interface loopback0
ip address 11.11.11.11/32
exit
interface loopback1
ip vrf forwarding v1
ip address 11.1.1.1/32
exit
interface nve0
source eth-0-2
member vni 1000 associate-vrf
exit
evpn
exit
router bgp 65002
neighbor 2.2.2.2 remote-as 65000
network 2.2.2.0 mask 255.255.255.0
network 11.11.11.11 mask 255.255.255.255
exit
router bgp 64512 view 64512
neighbor 10.10.10.10 remote-as 64512
neighbor 10.10.10.10 update-source loopback0
address-family l2vpn evpn
neighbor 10.10.10.10 activate
neighbor 10.10.10.10 send-community both
exit-address-family
address-family ipv4 vrf v1
advertise l2vpn evpn
redistribute connected
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 下发初始配置 | 按 4.1 在 DUTA、DUTB、DUTC 下发配置 | 所有配置命令均被接受，无错误回显 |
| 基线 | 等待就绪并检查 | DUTA：`show interface PortA` | 回显包含 `Interface current state: UP` |
| 基线 | 等待就绪并检查 | DUTA：`show interface PortC` | 回显包含 `Interface current state: UP` |
| 基线 | 等待就绪并检查 | DUTB：`show interface PortA` | 回显包含 `Interface current state: UP` |
| 基线 | 等待就绪并检查 | DUTB：`show interface PortC` | 回显包含 `Interface current state: UP` |
| 基线 | 等待就绪并检查 | DUTB：`show interface PortB` | 回显包含 `Interface current state: UP` |
| 基线 | 等待就绪并检查 | DUTC：`show interface PortB` | 回显包含 `Interface current state: UP` |
| 触发 | 下发触发/恢复配置 | DUTA：`clear ip bgp *` | 命令均被接受，设备进入下一观测状态 |
| 触发 | 下发触发/恢复配置 | DUTB：`clear ip bgp *` | 命令均被接受，设备进入下一观测状态 |
| 触发 | 下发触发/恢复配置 | DUTC：`clear ip bgp *` | 命令均被接受，设备进入下一观测状态 |
| 观测 | 等待就绪并检查 | DUTA：`show ip route` | 在 60s 内轮询，回显包含 `B`、`11.11.11.11/32` |
| 观测 | 等待就绪并检查 | DUTB：`show ip route` | 在 60s 内轮询，回显包含 `B`、`10.10.10.10/32` |
| 触发 | 下发触发/恢复配置 | DUTA：`clear bgp view 64512 *` | 命令均被接受，设备进入下一观测状态 |
| 触发 | 下发触发/恢复配置 | DUTC：`clear bgp view 64512 *` | 命令均被接受，设备进入下一观测状态 |
| 观测 | 等待就绪并检查 | DUTA：`show ip route vrf v1` | 在 60s 内轮询，回显包含 `B`、`11.1.1.1/32` |
| 观测 | 等待就绪并检查 | DUTC：`show ip route vrf v1` | 在 60s 内轮询，回显包含 `B`、`10.1.1.1/32` |
| 观测 | 等待就绪并检查 | DUTA：`ping vrf v1 11.1.1.1` | 在 30s 内轮询，回显包含 `0% packet loss` |
| 观测 | 等待就绪并检查 | DUTC：`ping vrf v1 10.1.1.1` | 在 30s 内轮询，回显包含 `0% packet loss` |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | DUTA：`show interface PortA` | 回显包含 `Interface current state: UP` |
| 协议状态面 | DUTA：`show interface PortC` | 回显包含 `Interface current state: UP` |
| 协议状态面 | DUTB：`show interface PortA` | 回显包含 `Interface current state: UP` |
| 协议状态面 | DUTB：`show interface PortC` | 回显包含 `Interface current state: UP` |
| 协议状态面 | DUTB：`show interface PortB` | 回显包含 `Interface current state: UP` |
| 协议状态面 | DUTC：`show interface PortB` | 回显包含 `Interface current state: UP` |
| 表项面 | DUTA：`show ip route` | 在 60s 内轮询，回显包含 `B`、`11.11.11.11/32` |
| 表项面 | DUTB：`show ip route` | 在 60s 内轮询，回显包含 `B`、`10.10.10.10/32` |
| 表项面 | DUTA：`show ip route vrf v1` | 在 60s 内轮询，回显包含 `B`、`11.1.1.1/32` |
| 表项面 | DUTC：`show ip route vrf v1` | 在 60s 内轮询，回显包含 `B`、`10.1.1.1/32` |
| 转发面 | DUTA：`ping vrf v1 11.1.1.1` | 在 30s 内轮询，回显包含 `0% packet loss` |
| 转发面 | DUTC：`ping vrf v1 10.1.1.1` | 在 30s 内轮询，回显包含 `0% packet loss` |
| 恢复 / 资源面 | 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

DUTA：

```text
configure terminal
no ip vrf v1
interface PortA
switchport
vxlan uplink disable
exit
no evpn
no interface nve 0
no interface loopback 0
no interface loopback 1
no router bgp 65001
no router bgp 64512 view 64512
end
```

DUTB：

```text
configure terminal
interface PortA
switchport
exit
interface PortB
switchport
exit
no router bgp 65000
end
```

DUTC：

```text
configure terminal
no ip vrf v1
interface PortB
switchport
vxlan uplink disable
exit
no evpn
no interface nve 0
no interface loopback 0
no interface loopback 1
no router bgp 65002
no router bgp 64512 view 64512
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
| 步骤：基线 / 等待就绪并检查 | 回显包含 `Interface current state: UP` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 回显包含 `Interface current state: UP` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 回显包含 `Interface current state: UP` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 回显包含 `Interface current state: UP` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 回显包含 `Interface current state: UP` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 回显包含 `Interface current state: UP` |  |  |  |
| 步骤：触发 / 下发触发/恢复配置 | 命令均被接受，设备进入下一观测状态 |  |  |  |
| 步骤：触发 / 下发触发/恢复配置 | 命令均被接受，设备进入下一观测状态 |  |  |  |
| 步骤：触发 / 下发触发/恢复配置 | 命令均被接受，设备进入下一观测状态 |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `B`、`11.11.11.11/32` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `B`、`10.10.10.10/32` |  |  |  |
| 步骤：触发 / 下发触发/恢复配置 | 命令均被接受，设备进入下一观测状态 |  |  |  |
| 步骤：触发 / 下发触发/恢复配置 | 命令均被接受，设备进入下一观测状态 |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `B`、`11.1.1.1/32` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `B`、`10.1.1.1/32` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 30s 内轮询，回显包含 `0% packet loss` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 30s 内轮询，回显包含 `0% packet loss` |  |  |  |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 观测：协议状态面 / DUTA：`show interface PortA` | 回显包含 `Interface current state: UP` |  |  |  |
| 观测：协议状态面 / DUTA：`show interface PortC` | 回显包含 `Interface current state: UP` |  |  |  |
| 观测：协议状态面 / DUTB：`show interface PortA` | 回显包含 `Interface current state: UP` |  |  |  |
| 观测：协议状态面 / DUTB：`show interface PortC` | 回显包含 `Interface current state: UP` |  |  |  |
| 观测：协议状态面 / DUTB：`show interface PortB` | 回显包含 `Interface current state: UP` |  |  |  |
| 观测：协议状态面 / DUTC：`show interface PortB` | 回显包含 `Interface current state: UP` |  |  |  |
| 观测：表项面 / DUTA：`show ip route` | 在 60s 内轮询，回显包含 `B`、`11.11.11.11/32` |  |  |  |
| 观测：表项面 / DUTB：`show ip route` | 在 60s 内轮询，回显包含 `B`、`10.10.10.10/32` |  |  |  |
| 观测：表项面 / DUTA：`show ip route vrf v1` | 在 60s 内轮询，回显包含 `B`、`11.1.1.1/32` |  |  |  |
| 观测：表项面 / DUTC：`show ip route vrf v1` | 在 60s 内轮询，回显包含 `B`、`10.1.1.1/32` |  |  |  |
| 观测：转发面 / DUTA：`ping vrf v1 11.1.1.1` | 在 30s 内轮询，回显包含 `0% packet loss` |  |  |  |
| 观测：转发面 / DUTC：`ping vrf v1 10.1.1.1` | 在 30s 内轮询，回显包含 `0% packet loss` |  |  |  |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
