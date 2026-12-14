# 支持配置 1 to 1 vlan translate 等 2 个子用例

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：支持配置 1 to 1 vlan translate 等 2 个子用例
- 所属特性 / 分组：`03-ETHERNET` / `VLAN映射配置` / `802.1Q Tunneling / QinQ`
- 级别：P1
- 类型：流量

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default`；测试仪端口：StreamPort.A / StreamPort.B；表项、实例或邻居数满足用例要求 |
| 软件版本 | 无 |
| License | 支持802.1Q Tunneling / QinQ相关命令 |
| 端口数量 | 至少 2 个可配置接口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
                         +--------+
 StreamPort.A <=> PortA--|  DUTA  |--PortB <=> StreamPort.B
                         +--------+
```

## 3. 预置条件

### 3.1 初始状态

- 初始状态：设备接口处于默认二层或三层状态；本文档涉及的 VLAN、VRF、协议进程、静态路由、隧道、ACL、QoS 对象均为空；测试仪端口已连接并可用，收发端口与拓扑中的 `StreamPort` 对应；设备已具备 console、telnet 或 ssh 登录方式，可进入全局配置模式

## 4. 测试步骤与预期结果

### 4.1 配置

# 子用例 0010.1
configure terminal
vlan database
vlan 2-200
exit
ethernet evc 1
dot1q mapped-vlan 200
exit
vlan mapping table vm
raw-vlan-translate 10 evc 1
exit
interface PortA
switchport mode dot1q-tunnel
switchport dot1q-tunnel allowed vlan all
switchport dot1q-tunnel type flex
switchport dot1q-tunnel vlan mapping table vm
exit
interface PortB
switchport mode trunk
switchport trunk allowed vlan all
end

# 子用例 0010.2
configure terminal
vlan database
vlan 2-200
exit
ethernet evc 1
dot1q mapped-vlan 200
exit
vlan mapping table vm
raw-vlan-translate 10 evc 1
raw-vlan-translate 20 evc 1
exit
interface PortA
switchport mode dot1q-tunnel
switchport dot1q-tunnel allowed vlan all
switchport dot1q-tunnel type flex
switchport dot1q-tunnel vlan mapping table vm
exit
interface PortB
switchport mode trunk
switchport trunk allowed vlan all
end

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 配置 | 下发 0010.1 配置 | 按 4.1 执行 | 命令均被接受 |
| 配置 | 下发 0010.2 配置 | 按 4.1 执行 | 命令均被接受 |
| 发送 | 双向发送流量 | 按 4.3 参数发流 | 见 4.4 判据 |
| 观测 | 观测与判定 | 按 4.4 执行 | 见 4.4 判据 |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |

### 4.3 流量参数

- 发送方式：测试仪
- 发送端口：StreamPort.A、StreamPort.B（双向）
- 接收端口：StreamPort.B、StreamPort.A（双向）
- 报文特征（含帧长）：以太网 + VLAN 10/200 + IPv4 2.2.2.2；帧长按测试仪默认
- 发送模式与速率：定量发送，每流 10 个报文
- 发送数量 / 时长：每流 10 个报文

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 报文面 | 0010.1 抓包 | StreamPort.A 发送vlan 10的报文，StreamPort.B 能够收到vlan 200的报文 |
| 报文面 | 0010.1 抓包 | StreamPort.B 发送vlan 200的报文，StreamPort.B 能够收到vlan 10的报文 |
| 报文面 | 0010.2 抓包 | StreamPort.A 发送vlan 10的报文，StreamPort.B 能够收到vlan 200的报文 |
| 报文面 | 0010.2 抓包 | StreamPort.A 发送vlan 20的报文，StreamPort.B 能够收到vlan 200的报文 |
| 报文面 | 0010.2 抓包 | StreamPort.B 发送vlan 200的报文，StreamPort.A 能够收到vlan 200的报文 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

## 5. 清理

# 子用例 0010.1
configure terminal
vlan database
no vlan 2-200
exit
interface PortA
switchport mode access
exit
interface PortB
switchport mode access
exit
no vlan mapping table vm
no ethernet evc 1
end

# 子用例 0010.2
configure terminal
vlan database
no vlan 2-200
exit
interface PortA
switchport mode access
exit
interface PortB
switchport mode access
exit
no vlan mapping table vm
no ethernet evc 1
end

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 报文面（0010.1） | 见 4.4 判据 | | | |
| 报文面（0010.2） | 见 4.4 判据 | | | |
| 恢复 / 资源面 | 见 4.4 判据 | | | |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0010.1` | | | |
| `0010.2` | | | |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
