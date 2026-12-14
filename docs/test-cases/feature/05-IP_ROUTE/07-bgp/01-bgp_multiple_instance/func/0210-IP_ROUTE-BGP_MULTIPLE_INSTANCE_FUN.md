# 测试BGP多实例配置 ipv6 地址族路由重分布

## 1. 基本信息

- 用例编号：`0210`
- 用例标题：测试BGP多实例配置 ipv6 地址族路由重分布
- 所属特性 / 分组：`05-IP_ROUTE` / `BGP配置` / `BGP多实例`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`ipv6`；测试仪端口：StreamPort.A / StreamPort.B；表项、实例或邻居数满足用例要求 |
| 软件版本 | 无 |
| License | 支持BGP多实例相关命令 |
| 端口数量 | 至少 4 个可配置接口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
  +--------+                   +--------+
  |        |--PortA <=> PortA--|        |
  |  DUTA  |                   |  DUTB  |
  |        |--PortB <=> PortB--|        |
  +--------+                   +--------+
```

用例拓扑如下。执行前按对应拓扑完成设备与测试仪连线。
适用用例：0250
内置拓扑：`LinkConstraint.two_devices_topo_links_type_1`、`LinkConstraint.three_devices_topo_links_type_1`、`LinkConstraint.four_devices_topo_links_type_1`、`LinkConstraint.three_devices_topo_links_type_5`、`LinkConstraint.two_devices_topo_links_type_2`。

## 3. 预置条件

### 3.1 初始状态

- 初始状态：设备接口处于默认二层或三层状态；本文档涉及的 VLAN、VRF、协议进程、静态路由、隧道、ACL、QoS 对象均为空；测试仪端口已连接并可用，收发端口与用例拓扑中的端口对应；设备已具备 console、telnet 或 ssh 登录方式，可进入全局配置模式

## 4. 测试步骤与预期结果

### 4.1 配置

```text
configure terminal
ipv6 enable
router-id 1.1.1.1
interface PortA
no switchport
ipv6 address 1::1/64
exit
interface PortB
no switchport
ipv6 address 2::1/64
exit
router bgp 100 view test1
neighbor 1::2 remote-as 100
exit
router bgp 200 view test2
neighbor 2::2 remote-as 200
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 配置 | 下发配置 | 按 4.1 执行 | 命令均被接受 |
| 观测 | 执行 `show running-config` | `show running-config` | 见 4.4 判据 |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 表项 / 配置面 | `show running-config` | 回显包含：DUTA：执行 `ping ipv6 1::2`，回显应包含 ` 0% packet loss`；DUTA：执行 `ping ipv6 2::2`，回显应包含 ` 0% packet loss`；DUTA：执行 `show bgp ipv6 view test1`，回显应包含 `i1::/64`；DUTA：执行 `show bgp ipv6 view test1`，回显应包含 `i2::/64`；DUTA：执行 `show bgp ipv6 view test2`，回显应包含 `i1::/64`；DUTA：执行 `show bgp ipv6 view test2`，回显应包含 `i2::/64`；DUTA：执行 `show bgp ipv6 view test1`，回显应包含 `i1::/64`；DUTA：执行 `show bgp ipv6 view test1`，回显应包含 `i2::/64`；DUTA：执行 `show bgp ipv6 view test2`，回显应包含 `i1::/64`；DUTA：执行 `show bgp ipv6 view test2`，回显应包含 `i2::/64`；DUTA：执行 `show bgp ipv6 view test1`，回显应包含 `i1::/64`；DUTA：执行 `show bgp ipv6 view test1`，回显应包含 `i2::/64`；DUTA：执行 `show bgp ipv6 view test2`，回显应包含 `i1::/64`；DUTA：执行 `show bgp ipv6 view test2`，回显应包含 `i2::/64`；DUTA：执行 `show bgp ipv6 view test1`，回显应包含 `i1::/64`；DUTA：执行 `show bgp ipv6 view test1`，回显应包含 `i2::/64`；DUTA：执行 `show bgp ipv6 view test2`，回显应包含 `i1::/64`；DUTA：执行 `show bgp ipv6 view test2`，回显应包含 `i2::/64` |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

## 5. 清理

```text
configure terminal
no router bgp 100 view test1
no router bgp 200 view test2
no ipv6 enable
no router-id
interface PortA
switchport
exit
interface PortB
switchport
exit
interface PortC
switchport
exit
```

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
| `0210` | | | |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
