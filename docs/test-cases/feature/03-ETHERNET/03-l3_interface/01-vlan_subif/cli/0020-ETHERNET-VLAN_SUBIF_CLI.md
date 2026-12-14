# 支持在VLAN子接口上配置DHCPv6 Relay

## 1. 基本信息

- 用例编号：`0020`
- 用例标题：支持在VLAN子接口上配置DHCPv6 Relay
- 所属特性 / 分组：`03-ETHERNET` / `03-l3_interface/01-vlan_subif`
- 级别：P1
- 类型：CLI

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default` |
| 软件版本 | 接受本用例命令 |
| License | 无 |
| 端口数量 | 用例拓扑中的逻辑端口可用 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
                         +--------+
 StreamPort.A <=> PortA--|  DUTA  |--PortB <=> StreamPort.B
                         +--------+
```

                         +--------+
 StreamPort.A <=> PortA--|  DUTA  |--PortB <=> StreamPort.B
                         +--------+
单设备 CLI 用例，通过管理网或带内口登录。

## 3. 预置条件

### 3.1 初始状态

- 初始状态：相关接口、VLAN、协议进程、ACL、QoS 对象处于默认状态；设备可通过 Telnet/SSH 登录，并可进入全局配置模式

## 4. 测试步骤与预期结果

### 4.1 配置

1. 全局使能 IPv6 与 DHCPv6 Relay。
2. 创建 DHCPv6 服务器组 1，服务器地址为 `2001::2`。
3. 将 `Port.A` 改为三层接口并创建 VLAN 子接口 `.1`，配置 `dot1q termination vid 100`。
4. 子接口配置 IPv6 地址 `2001::1/64` 并加入 DHCPv6 服务器组 1。

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 配置 | 下发配置 | 按 4.1 执行 | 命令均被接受 |
| 观测 | 执行 `show running-config interface PortA.1`。 | `show running-config interface PortA.1` | 见 4.4 判据 |
| 观测 | 执行 `show running-config \| include dhcpv6`。 | `show running-config \| include dhcpv6` | 见 4.4 判据 |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 功能面 | 按用例步骤 | 子接口回显包含 `dot1q termination vid 100`、`ipv6 address 2001::1/64`、`dhcpv6-server 1` |
| 功能面 | 按用例步骤 | 全局回显包含 `dhcpv6-server 1 2001::2` 与 `dhcpv6 relay` |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

## 5. 清理

- 删除 VLAN 子接口。
- `Port.A` 恢复 `switchport`。
- 删除 DHCPv6 服务器组与全局 DHCPv6 Relay 配置。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 功能面 | 见 4.4 判据 |  |  |  |
| 功能面 | 见 4.4 判据 |  |  |  |
| 恢复 / 资源面 | 见 4.4 判据 |  |  |  |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0020` |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
