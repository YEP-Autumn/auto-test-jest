# 测试 VRF 前缀和 VRF 下一跳静态路由配置recursive-lookup host-route

## 1. 基本信息

- 用例编号：`0040`
- 用例标题：测试 VRF 前缀和 VRF 下一跳静态路由配置recursive-lookup host-route
- 所属特性 / 分组：`05-IP_ROUTE` / `IP单播路由配置` / `递归下一跳`
- 级别：P1
- 类型：流量

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default`；测试仪端口：StreamPort.A / StreamPort.B；表项、实例或邻居数满足用例要求 |
| 软件版本 | 无 |
| License | 支持递归下一跳相关命令 |
| 端口数量 | 至少 2 个可配置接口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
                         +--------+
 StreamPort.A <=> PortA--|  DUTA  |--PortB <=> StreamPort.B
                         +--------+
```

用例拓扑如下。执行前按对应拓扑完成设备与测试仪连线。
适用用例：0040
内置拓扑：`LinkConstraint.one_device_topo_links_type_1`。

## 3. 预置条件

### 3.1 初始状态

- 初始状态：设备接口处于默认二层或三层状态；本文档涉及的 VLAN、VRF、协议进程、静态路由、隧道、ACL、QoS 对象均为空；测试仪端口已连接并可用，收发端口与用例拓扑中的端口对应；设备已具备 console、telnet 或 ssh 登录方式，可进入全局配置模式

## 4. 测试步骤与预期结果

### 4.1 配置

```text
configure terminal
ip vrf vpn1
exit
ip vrf vpn2
exit
interface PortA
no switchport
ip vrf forwarding vpn1
ip address 1.1.1.1/24
exit
interface PortB
no switchport
ip vrf forwarding vpn2
ip address 2.2.2.1/24
exit
arp vrf vpn2 2.2.2.100 2.2.100
ip route vrf vpn2 99.99.99.0/24 2.2.2.100
ip route vrf vpn2 99.99.99.100/32 2.2.2.100
ip route vrf vpn1 10.10.10.0/24 vrf vpn2 99.99.99.99
ip route vrf vpn1 11.11.11.0/24 vrf vpn2 99.99.99.99 recursive-lookup host-route
ip route vrf vpn1 12.12.12.0/24 vrf vpn2 99.99.99.100 recursive-lookup host-route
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
| 表项 / 配置面 | `show running-config` | 回显包含：DUTA：执行 `show ip route vrf vpn1`，回显应包含 `10.10.10.0/24`；DUTA：执行 `show ip route vrf vpn1`，回显应包含 `11.11.11.0/24`；DUTA：执行 `show ip route vrf vpn1`，回显应包含 `12.12.12.0/24`；DUTA：执行 `show ip route vrf vpn1 database`，回显应匹配正则 `/11.11.11.0/24.*?inactive/`；流量发送验证: 10.10.10.0/24路由生效(递归解析成功), StreamPort.B 应收到对应报文；流量发送验证: 11.11.11.0/24路由inactive(recursive-lookup host-route未生效), StreamPort.B 不应收到报文；流量发送验证: 12.12.12.0/24路由生效(recursive-lookup host-route生效), StreamPort.B 应收到对应报文 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

## 5. 清理

```text
configure terminal
no ip vrf vpn1
no ip vrf vpn2
interface PortA
switchport
exit
interface PortB
switchport
exit
end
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
| `0040` | | | |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
