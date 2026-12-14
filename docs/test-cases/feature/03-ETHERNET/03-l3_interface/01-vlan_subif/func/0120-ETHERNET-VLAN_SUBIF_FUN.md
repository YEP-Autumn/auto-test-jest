# 支持在VLAN子接口上配置PIMv6-SM

## 1. 基本信息

- 用例编号：`0120`
- 用例标题：支持在VLAN子接口上配置PIMv6-SM
- 所属特性 / 分组：`03-ETHERNET` / `三层接口配置` / `VLAN子接口`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`ipv6`；测试仪端口：StreamPort.A / StreamPort.B；表项、实例或邻居数满足用例要求 |
| 软件版本 | 无 |
| License | 支持VLAN子接口相关命令 |
| 端口数量 | 至少 3 个可配置接口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
                         +--------+                   +--------+
                         |        |--PortA <=> PortA--|        |
 StreamPort.A <=> PortD--|  DUTA  |                   |  DUTB  |--PortD <=> StreamPort.B
                         |        |--PortC <=> PortC--|        |
                         +--------+                   +--------+
```

用例拓扑如下。执行前按对应拓扑完成设备与测试仪连线。
适用用例：0270

## 3. 预置条件

### 3.1 初始状态

- 初始状态：设备接口处于默认二层或三层状态；本文档涉及的 VLAN、VRF、协议进程、静态路由、隧道、ACL、QoS 对象均为空；测试仪端口已连接并可用，收发端口与拓扑中的 `StreamPort` 对应；设备已具备 console、telnet 或 ssh 登录方式，可进入全局配置模式；当前不执行的用例不执行；其设计内容保留在第 4 节

## 4. 测试步骤与预期结果

### 4.1 配置

```text
configure terminal
ipv6 enable
interface PortA
no switchport
exit
interface PortA.1
dot1q termination vid 100
ipv6 address 2001:9::1/64
ipv6 pim sparse-mode
exit
interface PortD
no switchport
exit
interface PortD.1
dot1q termination vid 200
ipv6 address 2001:1::1/64
ipv6 pim sparse-mode
exit
ipv6 pim rp-address 2001:1::1
ipv6 route 2001:2::/64 2001:9::2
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
| 表项 / 配置面 | `show running-config` | 回显包含：DUTA：执行 `show ipv6 pim sparse-mode rp mapping`，回显应包含 `RP: 2001:1::1`；DUTB：执行 `show ipv6 pim sparse-mode rp mapping`，回显应包含 `RP: 2001:1::1`；DUTA：执行 `show ipv6 pim sparse-mode interface`，回显应包含 `PortA.1`；DUTB：执行 `show ipv6 pim sparse-mode interface`，回显应包含 `PortA.1` |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

## 5. 清理

```text
configure terminal
no ipv6 enable
no interface PortA.1
no interface PortD.1
interface PortA
switchport
exit
interface PortD
switchport
exit
no ipv6 pim rp-address 2001:1::1
no ipv6 route 2001:2::/64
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
| `0120` | | | |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
