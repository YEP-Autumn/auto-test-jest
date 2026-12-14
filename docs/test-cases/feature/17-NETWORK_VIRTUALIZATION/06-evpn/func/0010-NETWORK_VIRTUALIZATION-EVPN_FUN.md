# BGP EVPN 发布远端 VRF 路由且普通路由转发正常

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：BGP EVPN 发布远端 VRF 路由且普通路由转发正常
- 所属特性 / 分组：
- 级别：P0
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default`；VRF、VNI、BGP 邻居数满足用例要求 |
| 软件版本 | 无 |
| License | 支持 EVPN、VXLAN、BGP |
| 端口数量 | 至少 4 个可配置三层接口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
  DUTA.PortA -- 100.100.100.0/24 -- DUTB.PortA
  DUTB.PortB -- 100.100.101.0/24 -- DUTC.PortA

  DUTA.PortB -- 3.3.3.0/24 -- DUTC.PortB   (pc1 -> v2)
  DUTA.PortC -- 3.3.3.0/24 -- DUTC.PortC   (pc2 -> global)
```

- 业务 VRF：DUTA `v1`（RD `1000:1`、RT `100:1000`、VNI `1000`）；DUTC `v2`（RD `1000:2`、RT `100:1000`、VNI `1000`）。
- 非 VXLAN VRF：DUTA `pc1`、`pc2`，仅作三层转发，无 EVPN 参数。
- BGP：双方 AS `100`，DUTA（`100.100.100.1`）与 DUTC（`100.100.101.1`）经 DUTB 建立 IPv4 与 L2VPN EVPN 两个地址族；IPv4 中 DUTA 发布 `11.1.1.1/32`、DUTC 发布 `3.3.3.0/24`；EVPN 中双方发送 community；`v1`/`v2` 下发布 EVPN 并重分发直连。
- 静态路由：DUTA `100.100.101.0/24 → 100.100.100.2`、`vrf pc1/pc2 0.0.0.0/0 → 3.3.3.1`；DUTB `3.3.3.0/24 → 100.100.101.1`、`11.1.1.1/32 → 100.100.100.1`、`11.1.1.2/32 → 100.100.101.1`；DUTC `100.100.100.0/24 → 100.100.101.2`。
说明：`3.3.3.0/24` 在 `pc1`、`pc2`、`v2`、全局四个域中复用，属有意设计；DUTA 与 DUTC 各有一个端口接测试仪，本用例不使用。

| 设备 | 接口 | 对端设备 | 对端接口 |
| --- | --- | --- | --- |
| DUTA | 全局 | underlay 接口，开启 VXLAN 上行，并作为隧道源接口 |  |
| DUTA | `pc1` | 业务实例 1 接入 |  |
| DUTA | `pc2` | 业务实例 2 接入 |  |
| DUTA | `v1` | VXLAN 路径的被 ping 目标 |  |
| DUTA | 全局 | 普通路由路径的被 ping 目标，经 BGP IPv4 发布 |  |
| DUTA | 关联 `v1` | VXLAN 隧道端点 |  |
| DUTB | 全局 | underlay 中转 |  |
| DUTB | 全局 | underlay 中转 |  |
| DUTC | 全局 | underlay 接口，开启 VXLAN 上行，并作为隧道源接口 |  |
| DUTC | `v2` | 业务实例 1 对端（EVPN 业务 VRF） |  |
| DUTC | 全局 | 业务实例 2 对端（非 EVPN） |  |
| DUTC | `v2` | 业务地址，本用例不 ping |  |
| DUTC | 关联 `v2` | VXLAN 隧道端点 |  |

## 3. 预置条件

### 3.1 初始状态

- 初始状态：三台支持 BGP EVPN 与 VXLAN 的交换设备，按第 2 节连线；DUTB 只需三层转发能力；三台设备接口均为二层默认态；VLAN、VRF、BGP、EVPN、隧道、loopback 与静态路由均为空；具备 console/telnet/ssh 登录方式

## 4. 测试步骤与预期结果

### 4.1 配置

```text
show interface PortA
show ip route
show running-config ip route
show ip bgp neighbors
show bgp evpn summary
show overlay tunnel
# ---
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
end
# ---
configure terminal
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
end
# ---
configure terminal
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
 exit
exit
end
# ---
configure terminal
ip route 100.100.101.0/24 100.100.100.2
ip route vrf pc1 0.0.0.0/0 3.3.3.1
ip route vrf pc2 0.0.0.0/0 3.3.3.1
end
# ---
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
# ---
ping 100.100.100.1
ping 100.100.101.1
# ---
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
end
# ---
configure terminal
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
end
# ---
configure terminal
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
end
# ---
configure terminal
ip route 100.100.100.0/24 100.100.101.2
end
# ---
DUTA：clear bgp *
DUTC：clear bgp *
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 配置 | 下发配置 | 按 4.1 执行 | 命令均被接受 |
| 观测 | 观测与判定 | 按 4.4 执行 | 见 4.4 判据 |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 表项 / 配置面 | `show running-config` | 回显包含：步骤 1：检查初始状态；步骤 2：配置 DUTA；步骤 3：配置 DUTB；步骤 4：配置 DUTC；步骤 5：触发并等待收敛；步骤 6：观测与校验 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

## 5. 清理

顺序为：业务路由 → 隧道接口、loopback → BGP、EVPN → VRF → 接口回二层。
（当前实现在 DUTA 上为先删 VRF，顺序与本节不同，见备注 2。）

**DUTA**

```
configure terminal
no ip route 100.100.101.0/24
no interface nve0
no interface loopback0
no interface loopback1
no evpn
no router bgp 100
no ip vrf v1
no ip vrf pc1
no ip vrf pc2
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

> VRF `pc1`、`pc2` 内的默认路由随 VRF 删除一并清除。

**DUTB**

```
configure terminal
no ip route 3.3.3.0/24
no ip route 11.1.1.1/32
no ip route 11.1.1.2/32
interface PortA
 switchport
exit
interface PortB
 switchport
end
```

**DUTC**

```
configure terminal
no ip route 100.100.100.0/24
no interface nve0
no interface loopback0
no evpn
no router bgp 100
no ip vrf v2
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

**恢复确认**：三台设备重新执行步骤 1 的检查命令，结果与初始状态一致；断开测试连接或移走测试仪。

用例失败时同样应执行清理；仅在需要保留现场定位时例外。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 表项 / 配置面 | 见 4.4 判据 | | | |
| 恢复 / 资源面 | 见 4.4 判据 | | | |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0010` | | | |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
