# 配置 IPv4、IPv6、VPNv4、EVPN 地址族后设备应接受配置并正确发布和学习 IPv4/IPv6 路由

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：配置 IPv4、IPv6、VPNv4、EVPN 地址族后设备应接受配置并正确发布和学习 IPv4/IPv6 路由
- 所属特性 / 分组：`05-IP_ROUTE` / `07-bgp` / `08-bgp_address_family`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default` |
| 软件版本 | Version 3.4.0.4 或更高 |
| License | 无 |
| 端口数量 | 两台 DUT 各至少 1 个三层接口 |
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

- 初始状态：DUT 接口处于默认二层状态；VLAN、VRF、BGP 进程、静态路由、ACL、QoS 对象及隧道均为空；设备可通过管理网或带内口登录并进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
ipv6 enable
interface PortA
no switchport
no shutdown
ip address 10.0.12.1/24
ipv6 address 1000::1/64
exit
router bgp 65001
bgp router-id 1.1.1.1
neighbor 10.0.12.2 remote-as 65002
neighbor 1000::2 remote-as 65002
address-family ipv4 unicast
neighbor 10.0.12.2 activate
exit-address-family
address-family ipv6 unicast
neighbor 1000::2 activate
exit-address-family
end
```

DUTB：

```text
configure terminal
ipv6 enable
interface PortA
no switchport
no shutdown
ip address 10.0.12.2/24
ipv6 address 1000::2/64
exit
interface loopback0
ip address 203.0.113.1/32
ipv6 address 2001:db8::1/128
exit
router bgp 65002
bgp router-id 2.2.2.2
neighbor 10.0.12.1 remote-as 65001
neighbor 1000::1 remote-as 65001
address-family ipv4 unicast
neighbor 10.0.12.1 activate
network 203.0.113.1/32
exit-address-family
address-family ipv6 unicast
neighbor 1000::1 activate
network 2001:db8::1/128
exit-address-family
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 下发初始配置 | 按 4.1 在 DUTA、DUTB 下发配置 | 所有配置命令均被接受，无错误回显，`network 2001:db8::1/128` 后 BGP 协议守护进程保持运行 |
| 基线 | 初始化 IPv6 邻居发现 | DUTA：`ping ipv6 1000::2` | IPv6 邻居可达，ping 丢包率为 0% |
| 基线 | 等待邻居就绪 | DUTA：`show ip bgp neighbors 10.0.12.2`；`show bgp ipv6 neighbors 1000::2` | IPv4 与 IPv6 BGP 邻居均在 60s 内进入 Established |
| 观测 | 校验 IPv4/IPv6 路由学习 | DUTA：`show ip bgp`、`show bgp ipv6 2001:db8::1/128`、`show ip route`、`show ipv6 route` | 学习到 `203.0.113.1/32` 与 `2001:db8::1/128`，IPv6 路由为 best 并进入 IPv6 路由表 |
| 观测 | 配置 VPNv4/EVPN 地址族并查询 | 按 4.1 追加配置；DUTA：`show running-config` | 运行配置包含 `address-family ipv6`、`address-family vpnv4 unicast`、`address-family l2vpn evpn` |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | DUTA：`show ip bgp neighbors 10.0.12.2`、`show bgp ipv6 neighbors 1000::2` | IPv4 与 IPv6 邻居状态均为 `BGP state = Established`，无协议守护进程异常回显 |
| 表项面 | DUTA：`show ip bgp`、`show bgp ipv6 2001:db8::1/128`、`show ip route 203.0.113.1/32`、`show ipv6 route 2001:db8::1/128` | IPv4 前缀与 IPv6 前缀均已学习且为最优路径，IPv6 前缀进入路由表 |
| 地址族配置面 | DUTA：`show running-config` | 包含 IPv6 Unicast、VPNv4 Unicast、L2VPN EVPN 地址族配置 |
| 计数 / 告警面 | DUTA：`show ip bgp neighbors` | 配置命令无错误回显，`notifications` 计数不异常增长 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 清理后无 BGP、EVPN、Loopback、IPv6 接口地址与 `ipv6 enable` 残留 |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 设备能力不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

```text
configure terminal
no router bgp 65001
no router bgp 65002
no evpn
no interface loopback0
interface PortA
no ip address
no ipv6 address
switchport
no shutdown
exit
interface PortC
no ip address
switchport
exit
no ipv6 enable
end
```

清理后检查：

- 执行 `show running-config`，确认本用例新增的 BGP、EVPN、Loopback、接口 IPv4/IPv6 地址及 `ipv6 enable` 配置均已删除，残留对象数 = 0。
- 清理命令返回成功，无 `% Invalid input`、`% Incomplete command`、`% Protocol daemon is not running` 等错误回显。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 步骤：基线 / 下发初始配置 | 所有配置命令均被接受，无错误回显 | | | |
| 步骤：基线 / IPv6 邻居发现 | IPv6 邻居可达，ping 丢包率 0% | | | |
| 步骤：基线 / 等待邻居就绪 | IPv4 与 IPv6 邻居均在 60s 内 Established | | | |
| 步骤：观测 / IPv4/IPv6 路由学习 | 两个前缀均学习成功且 IPv6 前缀进入路由表 | | | |
| 步骤：观测 / VPNv4/EVPN 地址族配置 | 运行配置包含三个地址族 | | | |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留配置 | | | |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
