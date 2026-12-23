# 配置 EVPN/VXLAN 后 BGP 路由应引导测试仪流量完成转发

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：配置 EVPN/VXLAN 后 BGP 路由应引导测试仪流量完成转发
- 所属特性 / 分组：`05-IP_ROUTE` / `07-bgp` / `08-bgp_address_family`
- 级别：P1
- 类型：流量

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default` |
| 软件版本 | Version 3.4.0.4 或更高 |
| License | 无 |
| 端口数量 | 两台 DUT 各至少 2 个三层接口 |
| 测试仪端口数量 | 2 个（StreamPort.A、StreamPort.B） |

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

- 初始状态：DUT 接口处于默认二层状态；VLAN、VRF、BGP 进程、静态路由、ACL、QoS 对象及隧道均为空；设备可通过管理网或带内口登录并进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
vlan database
vlan 10
vlan 10 overlay enable
exit
interface PortA
no switchport
vxlan uplink enable
ip address 192.168.1.1/24
exit
interface PortD
switchport mode trunk
switchport trunk allowed vlan add 10
exit
interface loopback0
ip address 10.1.1.1/32
exit
interface nve0
source loopback0
member vni 10
exit
overlay
vlan 10 vni 10
exit
evpn
vni 10
rd 10:1
route-target both 10:10
exit
exit
router bgp 100 view test1
bgp router-id 10.1.1.1
neighbor 10.2.2.2 remote-as 100
neighbor 10.2.2.2 update-source loopback0
address-family ipv4
neighbor 10.2.2.2 activate
exit-address-family
address-family l2vpn evpn
neighbor 10.2.2.2 activate
neighbor 10.2.2.2 send-community both
exit-address-family
exit
ip route 10.2.2.2/32 192.168.1.2
end
```

DUTB：

```text
configure terminal
vlan database
vlan 10
vlan 10 overlay enable
exit
interface PortA
no switchport
vxlan uplink enable
ip address 192.168.1.2/24
exit
interface PortD
switchport mode trunk
switchport trunk allowed vlan add 10
exit
interface loopback0
ip address 10.2.2.2/32
exit
interface nve0
source loopback0
member vni 10
exit
overlay
vlan 10 vni 10
exit
evpn
vni 10
rd 10:2
route-target both 10:10
exit
exit
router bgp 100 view test1
bgp router-id 10.2.2.2
neighbor 10.1.1.1 remote-as 100
neighbor 10.1.1.1 update-source loopback0
address-family ipv4
neighbor 10.1.1.1 activate
exit-address-family
address-family l2vpn evpn
neighbor 10.1.1.1 activate
neighbor 10.1.1.1 send-community both
exit-address-family
exit
ip route 10.1.1.1/32 192.168.1.1
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 下发初始配置 | 按 4.1 在 DUTA、DUTB 下发配置 | 所有配置命令均被接受，无错误回显 |
| 基线 | 等待邻居与路由就绪 | DUTA：`show ip bgp neighbors`；DUTA：`show ip route` | 在 60s 内邻居 Established，路由表包含目标前缀 |
| 发送 | 开启抓包并发送流量 | StreamPort.B 开始抓包；StreamPort.A 按 4.3 参数发送 | 报文按 4.3 参数发送并进入统计 |
| 触发 | 执行用例触发动作 | 按标题场景执行链路、邻居或策略触发 | 设备进入目标观测状态 |
| 观测 | 校验接收流量与状态 | StreamPort.B 抓包统计；DUTA：`show ip bgp`、`show ip route` | 流量与状态满足 4.4 判据 |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.3 流量参数

- 发送方式：测试仪
- 发送端口：StreamPort.A
- 接收端口：StreamPort.B
- 报文特征（含帧长）：Ethernet 类型 0x0800；IPv4 192.0.2.10 → 198.51.100.10；UDP 1000 → 2000；帧长 64B
- 发送模式与速率：持续发送，1 包/ms
- 发送数量 / 时长：5000 包，约 5s；接收匹配数量 ≥ 4500 个，丢包数 ≤ 500 个
### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | DUTA：`show ip bgp neighbors` | 邻居状态符合用例标题描述的场景结果 |
| 表项面 | DUTA：`show ip bgp`、`show ip route` | 目标前缀与下一跳符合用例标题描述的结果 |
| 转发面 | StreamPort.B 抓包计数统计 | 按 4.3 参数接收报文，丢包数符合 4.4 判据 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 清理后无残留配置对象 |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 设备能力不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

```text
configure terminal
no router bgp 65001
no router bgp 65002
no interface loopback0
interface PortA
no ip address
switchport
no shutdown
exit
interface PortC
no ip address
switchport
exit
end
```

清理后检查：

- 执行 `show running-config`，确认本用例新增的 BGP、路由策略、接口三层配置均已删除，残留对象数 = 0。
- 清理命令返回成功，无 `% Invalid input`、`% Incomplete command` 等错误回显。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 步骤：基线 / 下发初始配置 | 所有配置命令均被接受，无错误回显 | | | |
| 步骤：观测 / 执行用例观测 | 满足 4.4 对应观测面判据 | | | |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留配置 | | | |
| 观测：协议状态面 | 符合 4.4 协议状态面判据 | | | |
| 观测：表项面 | 符合 4.4 表项面判据 | | | |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理后无残留配置对象 | | | |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
