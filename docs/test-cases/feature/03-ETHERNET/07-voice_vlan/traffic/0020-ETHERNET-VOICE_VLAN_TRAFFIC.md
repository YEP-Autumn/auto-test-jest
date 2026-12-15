# 安全模式下不匹配 OUI 的 Voice VLAN 报文被丢弃

## 1. 基本信息

- 用例编号：`0020`
- 用例标题：安全模式下不匹配 OUI 的 Voice VLAN 报文被丢弃
- 所属特性 / 分组：`03-ETHERNET` / `07-voice_vlan`
- 级别：P1
- 类型：流量

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default` |
| 软件版本 | 支持本用例特性的软件版本，且接受 4.1 中全部命令 |
| License | 无 |
| 端口数量 | 至少 2 个可配置接口 |
| 测试仪端口数量 | 2 个（StreamPort.A、StreamPort.B） |

## 2. 组网与拓扑

```text
                        +--------+
StreamPort.A <=> PortA--|  DUTA  |--PortB <=> StreamPort.B
                        +--------+
```

| 设备 | 接口 | 对端设备 | 对端接口 |
| --- | --- | --- | --- |
| 测试仪 | StreamPort.A | DUTA | PortA |
| DUTA | PortB | 测试仪 | StreamPort.B |

## 3. 预置条件

### 3.1 初始状态

- 初始状态：DUT 接口处于默认二层状态；本用例涉及的 VLAN、VRF、协议进程、静态路由、ACL、QoS 对象及隧道均为空；测试仪端口（StreamPort.A、StreamPort.B）已按第 2 章拓扑连接；设备可通过管理网或带内口登录并进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
vlan database
vlan 100
exit
interface PortA
switchport mode trunk
switchport trunk allowed vlan add 100
exit
interface PortB
switchport mode trunk
switchport trunk allowed vlan add 100
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 下发初始配置 | 按 4.1 在 DUTA 下发配置 | 所有配置命令均被接受，无错误回显 |
| 发送 | 开启抓包 | StreamPort.B 开始抓包 | 抓包会话启动并进入监听状态 |
| 发送 | 发送流量 | StreamPort.A 按 4.3 参数发送报文 | 报文按 4.3 参数发送并进入统计 |
| 观测 | 校验接收报文 | StreamPort.B 抓包匹配与计数检查 | 匹配报文数量 大于 0 个，报文字段满足 4.4 协议报文面判据 |
| 触发 | 下发触发/恢复配置 | DUTA：`configure terminal；voice vlan 100；voice vlan security enable；interface PortA；voice vlan enable；end` | 命令均被接受，设备进入下一观测状态 |
| 观测 | 等待就绪并检查 | DUTA：`show voice vlan state` | 在 10s 内轮询，回显包含 `Voice VLAN ID: 100` |
| 发送 | 开启抓包 | StreamPort.B 开始抓包 | 抓包会话启动并进入监听状态 |
| 发送 | 发送流量 | StreamPort.A 按 4.3 参数发送报文 | 报文按 4.3 参数发送并进入统计 |
| 观测 | 校验接收报文 | StreamPort.B 抓包匹配与计数检查 | 匹配报文数量 = 0 个，报文字段满足 4.4 协议报文面判据 |
| 恢复 | 恢复初始配置 | DUTA：`configure terminal；interface PortA；no voice vlan enable；switchport trunk allowed vlan remove 100；switchport mode access；exit；interface PortB；switchport trunk allowed vlan remove 100；switchport mode access；exit；no voice vlan；vlan database；no vlan 100；exit；end` | 恢复命令执行成功，端口恢复 access 模式，Voice VLAN 与 VLAN 100 配置已删除 |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.3 流量参数

- 发送方式：测试仪
- 发送端口：StreamPort.A
- 接收端口：StreamPort.B
- 报文特征（含帧长）：发送报文：Ethernet 目的 MAC 0011.2233.4466，源 MAC 0011.2233.4455，类型 0x8100；VLAN 100，内层类型 0x0800；IPv4 10.0.0.2 → 10.0.0.3，协议 UDP；UDP 1000 → 2000。接收匹配报文：Ethernet 目的 MAC 0011.2233.4466；VLAN 100；帧长：显式指定字段之外按测试仪默认帧长封装
- 发送模式与速率：STEP 步进发送，发送数量 5 包
- 发送数量 / 时长：STEP 发送 5 包；接收匹配数量大于 0 个；接收匹配数量 = 0 个

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议报文面 | StreamPort.B 抓包字段匹配 | 期望接收报文：Ethernet 目的 MAC 0011.2233.4466；VLAN 100 |
| 转发面 | StreamPort.B 抓包计数统计 | 匹配报文数量 大于 0 个 |
| 协议状态面 | DUTA：`show voice vlan state` | 在 10s 内轮询，回显包含 `Voice VLAN ID: 100` |
| 转发面 | StreamPort.B 抓包计数统计 | 匹配报文数量 = 0 个 |
| 恢复 / 资源面 | DUTA：`configure terminal；interface PortA；no voice vlan enable；switchport trunk allowed vlan remove 100；switchport mode access；exit；interface PortB；switchport trunk allowed vlan remove 100；switchport mode access；exit；no voice vlan；vlan database；no vlan 100；exit；end`；清理后执行 `show running-config` | 恢复命令执行成功，运行配置不含 Voice VLAN、VLAN 100 及端口 trunk 配置，端口恢复 access 模式 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

本用例在 4.2 恢复阶段下发以下配置恢复初始状态，无需额外清理命令。

DUTA：

```text
configure terminal
interface PortA
no voice vlan enable
switchport trunk allowed vlan remove 100
switchport mode access
exit
interface PortB
switchport trunk allowed vlan remove 100
switchport mode access
exit
no voice vlan
vlan database
no vlan 100
exit
end
```

清理后检查：

- 在 DUTA 执行 `show running-config`，确认 VLAN 100、Voice VLAN 及端口 trunk 配置均已删除，接口恢复 access 模式，残留对象数 = 0。
- 执行 `show voice vlan state`，确认 Voice VLAN ID 不再为 100。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 步骤：基线 / 下发初始配置 | 所有配置命令均被接受，无错误回显 |  |  |  |
| 步骤：发送 / 开启抓包 | 抓包会话启动并进入监听状态 |  |  |  |
| 步骤：发送 / 发送流量 | 报文按 4.3 参数发送并进入统计 |  |  |  |
| 步骤：观测 / 校验接收报文 | 匹配报文数量 大于 0 个，报文字段满足 4.4 协议报文面判据 |  |  |  |
| 步骤：触发 / 下发触发/恢复配置 | 命令均被接受，设备进入下一观测状态 |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 10s 内轮询，回显包含 `Voice VLAN ID: 100` |  |  |  |
| 步骤：发送 / 开启抓包 | 抓包会话启动并进入监听状态 |  |  |  |
| 步骤：发送 / 发送流量 | 报文按 4.3 参数发送并进入统计 |  |  |  |
| 步骤：观测 / 校验接收报文 | 匹配报文数量 = 0 个，报文字段满足 4.4 协议报文面判据 |  |  |  |
| 步骤：恢复 / 恢复初始配置 | 恢复命令执行成功，端口恢复 access 模式，Voice VLAN 与 VLAN 100 配置已删除 |  |  |  |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 观测：协议报文面 / StreamPort.B 抓包字段匹配 | 期望接收报文：Ethernet 目的 MAC 0011.2233.4466；VLAN 100 |  |  |  |
| 观测：转发面 / StreamPort.B 抓包计数统计 | 匹配报文数量 大于 0 个 |  |  |  |
| 观测：协议状态面 / DUTA：`show voice vlan state` | 在 10s 内轮询，回显包含 `Voice VLAN ID: 100` |  |  |  |
| 观测：转发面 / StreamPort.B 抓包计数统计 | 匹配报文数量 = 0 个 |  |  |  |
| 观测：恢复 / 资源面 / DUTA：`configure terminal；interface PortA；no voice vlan enable；switchport trunk allowed vlan remove 100；switchport mode access；exit；interface PortB；switchport trunk allowed vlan remove 100；switchport mode access；exit；no voice vlan；vlan database；no vlan 100；exit；end`；清理后执行 `show running-config` | 恢复命令执行成功，运行配置不含 Voice VLAN、VLAN 100 及端口 trunk 配置，端口恢复 access 模式 |  |  |  |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
