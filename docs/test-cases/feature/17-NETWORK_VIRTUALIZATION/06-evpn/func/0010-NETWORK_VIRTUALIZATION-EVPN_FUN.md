# BGP EVPN 发布远端 VRF 路由且普通路由转发正常

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：BGP EVPN 发布远端 VRF 路由且普通路由转发正常
- 所属特性 / 分组：`17-NETWORK_VIRTUALIZATION` / `06-evpn`
- 级别：P0
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default`；支持 VRF、VXLAN 与 BGP EVPN 所需表项与邻居规模 |
| 软件版本 | 支持本用例特性的软件版本，且接受 4.1 中全部命令 |
| License | 支持 EVPN、VXLAN、BGP |
| 端口数量 | 至少 4 个可配置三层接口 |
| 测试仪端口数量 | 2 个（StreamPort.A、StreamPort.B） |

## 2. 组网与拓扑

```text
                        +----------+                   +----------+
StreamPort.A <=> PortD--|   DUTA   |--PortA <=> PortA--|   DUTB   |
                        +-+-----+--+                   +----+-----+
                          |     |                           |
                        PortB PortC                         |
                          |     |                         PortB
                        PortB PortC                         |
                          |     |                           |
                        +-+-----+--+                        |
StreamPort.B <=> PortD--|   DUTC   |--PortA-----------------+
                        +----------+
```

| 设备 | 接口 | 对端设备 | 对端接口 |
| --- | --- | --- | --- |
| 测试仪 | StreamPort.A | DUTA | PortD |
| DUTA | PortA | DUTB | PortA |
| DUTA | PortB | DUTC | PortB |
| DUTA | PortC | DUTC | PortC |
| DUTB | PortB | DUTC | PortA |
| DUTC | PortD | 测试仪 | StreamPort.B |

## 3. 预置条件

### 3.1 初始状态

- 初始状态：DUT 接口处于默认二层状态；本用例涉及的 VLAN、VRF、协议进程、静态路由、ACL、QoS 对象及隧道均为空；测试仪端口（StreamPort.A、StreamPort.B）已按第 2 章拓扑连接；设备可通过管理网或带内口登录并进入全局配置模式。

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
ip vrf pc1
exit
ip vrf pc2
exit
interface PortA
no switchport
vxlan uplink enable
ip address 100.100.100.1/24
exit
interface PortB
no switchport
ip vrf forwarding pc1
ip address 3.3.3.100/24
exit
interface PortC
no switchport
ip vrf forwarding pc2
ip address 3.3.3.100/24
exit
interface PortD
no switchport
ip vrf forwarding v1
ip address 1.1.1.1/24
exit
interface loopback0
ip vrf forwarding v1
ip address 10.1.1.1/32
exit
interface loopback1
ip address 11.1.1.1/32
exit
interface nve0
source PortA
member vni 1000 associate-vrf
exit
evpn
exit
router bgp 100
neighbor 100.100.101.1 remote-as 100
address-family ipv4
network 11.1.1.1 mask 255.255.255.255
neighbor 100.100.101.1 activate
exit
address-family l2vpn evpn
neighbor 100.100.101.1 activate
neighbor 100.100.101.1 send-community both
exit
address-family ipv4 vrf v1
advertise l2vpn evpn
redistribute connected
end
configure terminal
ip route 100.100.101.0/24 100.100.100.2
ip route vrf pc1 0.0.0.0/0 3.3.3.1
ip route vrf pc2 0.0.0.0/0 3.3.3.1
end
```

DUTB：

```text
configure terminal
interface PortA
no switchport
ip address 100.100.100.2/24
exit
interface PortB
no switchport
ip address 100.100.101.2/24
exit
ip route 3.3.3.0/24 100.100.101.1
ip route 11.1.1.1/32 100.100.100.1
ip route 11.1.1.2/32 100.100.101.1
end
```

DUTC：

```text
configure terminal
ip vrf v2
rd 1000:2
route-target both 100:1000 evpn
vxlan vni 1000
exit
interface PortA
no switchport
vxlan uplink enable
ip address 100.100.101.1/24
exit
interface PortB
no switchport
ip vrf forwarding v2
ip address 3.3.3.1/24
exit
interface PortC
no switchport
ip address 3.3.3.1/24
exit
interface PortD
no switchport
ip vrf forwarding v2
ip address 2.2.2.1/24
exit
interface loopback0
ip vrf forwarding v2
ip address 10.1.1.2/32
exit
interface nve0
source PortA
member vni 1000 associate-vrf
exit
evpn
exit
router bgp 100
neighbor 100.100.100.1 remote-as 100
address-family ipv4
network 3.3.3.0 mask 255.255.255.0
neighbor 100.100.100.1 activate
exit
address-family l2vpn evpn
neighbor 100.100.100.1 activate
neighbor 100.100.100.1 send-community both
exit
address-family ipv4 vrf v2
advertise l2vpn evpn
redistribute connected
exit
exit
ip route 100.100.100.0/24 100.100.101.2
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 下发初始配置 | 按 4.1 在 DUTA、DUTB、DUTC 下发配置 | 所有配置命令均被接受，无错误回显 |
| 基线 | 重置 BGP 会话 | DUTB：`clear bgp *` | 命令执行成功，触发 BGP 邻居重新建立，后续等待路由/表项收敛 |
| 基线 | 等待就绪并检查 | DUTA：`ping vrf pc2 11.1.1.1` | 在 60s 内轮询，回显包含 `0% packet loss` |
| 基线 | 查询并校验 | DUTA：`show ip route vrf v1` | 回显同时包含 `10.1.1.2/32`；`overlay remote vxlan vtep`；`vni:1000` |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 转发面 | DUTA：`ping vrf pc2 11.1.1.1` | 在 60s 内轮询，回显包含 `0% packet loss` |
| 表项面 | DUTA：`show ip route vrf v1` | 回显同时包含 `10.1.1.2/32`；`overlay remote vxlan vtep`；`vni:1000` |
| 协议状态面 | DUTA、DUTB、DUTC：按 4.1 下发配置命令 | 所有配置命令均被接受，未出现 `% Invalid input`、`% Incomplete command` 等错误回显 |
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
no ip vrf pc1
no ip vrf pc2
no router bgp 100
no evpn
no ip route 100.100.101.0/24
no interface nve0
no interface loopback0
no interface loopback1
interface PortA
switchport
vxlan uplink disable
exit
interface PortB
switchport
exit
interface PortC
switchport
exit
interface PortD
switchport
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
no ip route 3.3.3.0/24
no ip route 11.1.1.1/32
no ip route 11.1.1.2/32
end
```

DUTC：

```text
configure terminal
no router bgp 100
no ip vrf v2
no evpn
no ip route 100.100.100.0/24
no interface nve0
no interface loopback0
interface PortA
vxlan uplink disable
switchport
exit
interface PortB
switchport
exit
interface PortC
switchport
exit
interface PortD
switchport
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
| 步骤：基线 / 重置 BGP 会话 | 命令执行成功，触发 BGP 邻居重新建立，后续等待路由/表项收敛 |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `0% packet loss` |  |  |  |
| 步骤：基线 / 查询并校验 | 回显同时包含 `10.1.1.2/32`；`overlay remote vxlan vtep`；`vni:1000` |  |  |  |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 观测：转发面 / DUTA：`ping vrf pc2 11.1.1.1` | 在 60s 内轮询，回显包含 `0% packet loss` |  |  |  |
| 观测：表项面 / DUTA：`show ip route vrf v1` | 回显同时包含 `10.1.1.2/32`；`overlay remote vxlan vtep`；`vni:1000` |  |  |  |
| 观测：协议状态面 / DUTA、DUTB、DUTC：按 4.1 下发配置命令 | 所有配置命令均被接受，未出现 `% Invalid input`、`% Incomplete command` 等错误回显 |  |  |  |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
