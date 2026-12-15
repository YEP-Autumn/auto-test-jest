# IPFIX 对入接口流量采样并向 Collector 发送流记录

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：IPFIX 对入接口流量采样并向 Collector 发送流记录
- 所属特性 / 分组：`09-NETWORK_MANAGEMENT` / `10-ipfix`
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
ipfix recorder rec1
match ipv4 source address
match ipv4 destination address
match transport source-port
match transport destination-port
collect counter bytes
collect counter packets
exit
ipfix sampler smp1
exit
ipfix exporter exp1
destination 10.0.2.10
source interface PortB
flow data timeout 1
template data timeout 1
event flow start
event flow end timeout
exit
ipfix monitor mon1
recorder rec1
exporter exp1
exit
interface PortA
no switchport
ip address 10.0.1.1/24
ipfix monitor input mon1 sampler smp1
exit
interface PortB
no switchport
ip address 10.0.2.1/24
exit
arp 10.0.2.10 2.2.2
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 下发初始配置 | 按 4.1 在 DUTA 下发配置 | 所有配置命令均被接受，无错误回显 |
| 基线 | 等待就绪并检查 | DUTA：`show interface PortB` | 在 15s 内轮询，回显包含 `Interface current state: UP` |
| 基线 | 等待就绪并检查 | DUTA：`show ip arp` | 在 30s 内轮询，回显包含 `10.0.2.10` |
| 发送 | 开启抓包 | StreamPort.B 开始抓包 | 抓包会话启动并进入监听状态 |
| 发送 | 发送流量 | StreamPort.A 按 4.3 参数发送报文 | 报文按 4.3 参数发送并进入统计 |
| 观测 | 校验接收报文 | StreamPort.B 抓包匹配与计数检查 | 匹配报文数量 大于 0 个，报文字段满足 4.4 协议报文面判据 |
| 清理 | 清理自定义配置并检查残留 | DUTA：`configure terminal；no arp 10.0.2.10；interface PortA；no ipfix monitor input；no ip address；switchport；exit；interface PortB；no ip address；switchport；exit；no ipfix monitor mon1；no ipfix exporter exp1；no ipfix sampler smp1；no ipfix recorder rec1；end` | 清理命令均执行成功，无错误回显；接口恢复默认二层、IPFIX 与 ARP 配置无残留 |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.3 流量参数

- 发送方式：测试仪
- 发送端口：StreamPort.A
- 接收端口：StreamPort.B
- 报文特征（含帧长）：发送报文：Ethernet 目的 MAC 0011.2233.4466，源 MAC 0011.2233.4455，类型 0x0800；IPv4 10.0.1.10 → 10.0.2.10，协议 UDP；UDP 1000 → 2000。接收匹配报文：UDP 缺省 → 2055；帧长：显式指定字段之外按测试仪默认帧长封装
- 发送模式与速率：STEP 步进发送，发送数量 100 包
- 发送数量 / 时长：STEP 发送 100 包；接收匹配数量大于 0 个

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | DUTA：`show interface PortB` | 在 15s 内轮询，回显包含 `Interface current state: UP` |
| 表项面 | DUTA：`show ip arp` | 在 30s 内轮询，回显包含 `10.0.2.10` |
| 协议报文面 | StreamPort.B 抓包字段匹配 | 期望接收报文：UDP 缺省 → 2055 |
| 转发面 | StreamPort.B 抓包计数统计 | 匹配报文数量 大于 0 个 |
| 恢复 / 资源面 | DUTA：`configure terminal；no arp 10.0.2.10；interface PortA；no ipfix monitor input；no ip address；switchport；exit；interface PortB；no ip address；switchport；exit；no ipfix monitor mon1；no ipfix exporter exp1；no ipfix sampler smp1；no ipfix recorder rec1；end` | 清理命令均执行成功，无错误回显；接口恢复默认二层、IPFIX 与 ARP 配置无残留 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

DUTA：

```text
configure terminal
no arp 10.0.2.10
interface PortA
no ipfix monitor input
no ip address
switchport
exit
interface PortB
no ip address
switchport
exit
no ipfix monitor mon1
no ipfix exporter exp1
no ipfix sampler smp1
no ipfix recorder rec1
end
```

清理后检查：

- 在 DUTA 执行 `show running-config`，确认 4.1 与 4.2 中新增的 IPFIX、ARP 与接口配置对象均已删除，残留对象数 = 0。
- 清理命令返回成功，无 `% Invalid input`、`% Incomplete command` 等错误回显。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 步骤：基线 / 下发初始配置 | 所有配置命令均被接受，无错误回显 |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 15s 内轮询，回显包含 `Interface current state: UP` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 30s 内轮询，回显包含 `10.0.2.10` |  |  |  |
| 步骤：发送 / 开启抓包 | 抓包会话启动并进入监听状态 |  |  |  |
| 步骤：发送 / 发送流量 | 报文按 4.3 参数发送并进入统计 |  |  |  |
| 步骤：观测 / 校验接收报文 | 匹配报文数量 大于 0 个，报文字段满足 4.4 协议报文面判据 |  |  |  |
| 步骤：清理 / 清理自定义配置并检查残留 | 清理命令均执行成功，无错误回显；接口恢复默认二层、IPFIX 与 ARP 配置无残留 |  |  |  |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 观测：协议状态面 / DUTA：`show interface PortB` | 在 15s 内轮询，回显包含 `Interface current state: UP` |  |  |  |
| 观测：表项面 / DUTA：`show ip arp` | 在 30s 内轮询，回显包含 `10.0.2.10` |  |  |  |
| 观测：协议报文面 / StreamPort.B 抓包字段匹配 | 期望接收报文：UDP 缺省 → 2055 |  |  |  |
| 观测：转发面 / StreamPort.B 抓包计数统计 | 匹配报文数量 大于 0 个 |  |  |  |
| 观测：恢复 / 资源面 / DUTA：`configure terminal；no arp 10.0.2.10；interface PortA；no ipfix monitor input；no ip address；switchport；exit；interface PortB；no ip address；switchport；exit；no ipfix monitor mon1；no ipfix exporter exp1；no ipfix sampler smp1；no ipfix recorder rec1；end` | 清理命令均执行成功，无错误回显；接口恢复默认二层、IPFIX 与 ARP 配置无残留 |  |  |  |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
