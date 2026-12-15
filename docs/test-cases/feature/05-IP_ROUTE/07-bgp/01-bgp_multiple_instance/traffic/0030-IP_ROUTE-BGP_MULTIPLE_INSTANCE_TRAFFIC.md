# BGP 三角形拓扑形成 ECMP 且中间节点故障后仍可转发

## 1. 基本信息

- 用例编号：`0030`
- 用例标题：BGP 三角形拓扑形成 ECMP 且中间节点故障后仍可转发
- 所属特性 / 分组：`05-IP_ROUTE` / `07-bgp` / `01-bgp_multiple_instance`
- 级别：P1
- 类型：流量

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default` |
| 软件版本 | 支持本用例特性的软件版本，且接受 4.1 中全部命令 |
| License | 无 |
| 端口数量 | 至少 4 个可配置接口 |
| 测试仪端口数量 | 2 个（StreamPort.A、StreamPort.B） |

## 2. 组网与拓扑

```text
                        +----------+                   +----------+
StreamPort.A <=> PortD--|   DUTA   |--PortA <=> PortA--|   DUTB   |
                        +-+-----+--+                   +----+-----+
                          |     |                           |
                        PortB PortC                         |
                          |     |                         PortB
                        PortB PortC                         |
                          |     |                           |
                        +-+-----+--+                        |
StreamPort.B <=> PortD--|   DUTC   |--PortA-----------------+
                        +----------+
```

| 设备 | 接口 | 对端设备 | 对端接口 |
| --- | --- | --- | --- |
| 测试仪 | StreamPort.A | DUTA | PortD |
| DUTA | PortA | DUTB | PortA |
| DUTA | PortB | DUTC | PortB |
| DUTA | PortC | DUTC | PortC |
| DUTB | PortB | DUTC | PortA |
| DUTC | PortD | 测试仪 | StreamPort.B |

## 3. 预置条件

### 3.1 初始状态

- 初始状态：DUT 接口处于默认二层状态；本用例涉及的 VLAN、VRF、协议进程、静态路由、ACL、QoS 对象及隧道均为空；测试仪端口（StreamPort.A、StreamPort.B）已按第 2 章拓扑连接；设备可通过管理网或带内口登录并进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
interface PortA
no switchport
ip address 10.0.1.1/24
exit
interface PortB
no switchport
ip address 10.0.2.1/24
exit
interface PortC
no switchport
ip address 10.0.3.1/24
exit
interface PortD
no switchport
ip address 192.168.10.1/24
exit
router bgp 65001
neighbor 10.0.1.2 remote-as 65002
neighbor 10.0.2.2 remote-as 65003
neighbor 10.0.3.2 remote-as 65003
max-paths ebgp 2
end
```

DUTB：

```text
configure terminal
interface PortA
no switchport
ip address 10.0.1.2/24
exit
interface PortB
no switchport
ip address 10.0.4.2/24
exit
router bgp 65002
neighbor 10.0.1.1 remote-as 65001
neighbor 10.0.4.3 remote-as 65003
end
```

DUTC：

```text
configure terminal
interface PortA
no switchport
ip address 10.0.4.3/24
exit
interface PortB
no switchport
ip address 10.0.2.2/24
exit
interface PortC
no switchport
ip address 10.0.3.2/24
exit
interface PortD
no switchport
ip address 192.168.20.1/24
exit
router bgp 65003
neighbor 10.0.4.2 remote-as 65002
neighbor 10.0.2.1 remote-as 65001
neighbor 10.0.3.1 remote-as 65001
network 192.168.20.0/24
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 下发初始配置 | 按 4.1 在 DUTA、DUTB、DUTC 下发配置 | 所有配置命令均被接受，无错误回显 |
| 基线 | 清除历史统计 | DUTA：`clear bgp *` | 命令执行成功，统计清零 |
| 基线 | 清除历史统计 | DUTB：`clear bgp *` | 命令执行成功，统计清零 |
| 基线 | 清除历史统计 | DUTC：`clear bgp *` | 命令执行成功，统计清零 |
| 基线 | 等待就绪并检查 | DUTA：`show ip bgp neighbors` | 在 90s 内轮询，回显包含 `10.0.1.2`、`BGP state = Established` |
| 基线 | 等待就绪并检查 | DUTA：`show ip bgp neighbors` | 在 90s 内轮询，回显包含 `10.0.2.2`、`BGP state = Established` |
| 基线 | 等待就绪并检查 | DUTA：`show ip bgp neighbors` | 在 90s 内轮询，回显包含 `10.0.3.2`、`BGP state = Established` |
| 基线 | 等待就绪并检查 | DUTA：`show ip route 192.168.20.0/24` | 在 120s 内轮询，回显包含 `192.168.20.0/24` |
| 基线 | 等待就绪并检查 | DUTA：`show ip bgp` | 在 120s 内轮询，回显包含 `10.0.2.2` |
| 基线 | 等待就绪并检查 | DUTA：`show ip bgp` | 在 120s 内轮询，回显包含 `10.0.3.2` |
| 基线 | 查询并校验 | DUTA：`show ip bgp` | 回显同时包含 `192.168.20.0/24`；`10.0.2.2`；`10.0.3.2` |
| 基线 | 查询并校验 | DUTA：`show ip route 192.168.20.0/24` | 回显同时包含 `192.168.20.0/24`；`bgp` |
| 触发 | 下发触发/恢复配置 | DUTB：`interface PortA；shutdown；exit；interface PortB；shutdown` | 命令均被接受，设备进入下一观测状态 |
| 观测 | 等待就绪并检查 | DUTA：`show ip route 192.168.20.0/24` | 在 90s 内轮询，回显包含 `192.168.20.0/24` |
| 观测 | 等待就绪并检查 | DUTA：`show ip bgp` | 在 90s 内轮询，回显包含 `10.0.2.2` |
| 观测 | 等待就绪并检查 | DUTA：`show ip bgp` | 在 90s 内轮询，回显包含 `10.0.3.2` |
| 观测 | 查询并校验 | DUTA：`show ip bgp` | 回显同时包含 `192.168.20.0/24`；`10.0.2.2`；`10.0.3.2` |
| 观测 | 查询并校验 | DUTA：`show ip route 192.168.20.0/24` | 回显同时包含 `192.168.20.0/24`；`bgp` |
| 触发 | 下发触发/恢复配置 | DUTC：`arp 192.168.20.10 2.2.2` | 命令均被接受，设备进入下一观测状态 |
| 观测 | 等待就绪并检查 | DUTC：`show ip arp` | 在 30s 内轮询，回显包含 `192.168.20.10` |
| 发送 | 开启抓包 | StreamPort.B 开始抓包 | 抓包会话启动并进入监听状态 |
| 发送 | 发送流量 | StreamPort.A 按 4.3 参数发送报文 | 报文按 4.3 参数发送并进入统计 |
| 观测 | 校验接收报文 | StreamPort.B 抓包匹配与计数检查 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面判据 |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.3 流量参数

- 发送方式：测试仪
- 发送端口：StreamPort.A
- 接收端口：StreamPort.B
- 报文特征（含帧长）：发送报文：Ethernet 目的 MAC DUTA 路由 MAC，源 MAC 00:00:00:11:22:33，类型 0x0800；IPv4 192.168.10.10 → 192.168.20.10。接收匹配报文：Ethernet 目的 MAC 2.2.2，源 MAC DUTC 路由 MAC，类型 0x0800；IPv4 192.168.10.10 → 192.168.20.10；帧长：显式指定字段之外按测试仪默认帧长封装
- 发送模式与速率：STEP 步进发送，发送数量 10 包
- 发送数量 / 时长：STEP 发送 10 包；接收匹配数量 = 10 个

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | DUTA：`show ip bgp neighbors` | 在 90s 内轮询，回显包含 `10.0.1.2`、`BGP state = Established` |
| 协议状态面 | DUTA：`show ip bgp neighbors` | 在 90s 内轮询，回显包含 `10.0.2.2`、`BGP state = Established` |
| 协议状态面 | DUTA：`show ip bgp neighbors` | 在 90s 内轮询，回显包含 `10.0.3.2`、`BGP state = Established` |
| 表项面 | DUTA：`show ip route 192.168.20.0/24` | 在 120s 内轮询，回显包含 `192.168.20.0/24` |
| 协议状态面 | DUTA：`show ip bgp` | 在 120s 内轮询，回显包含 `10.0.2.2` |
| 协议状态面 | DUTA：`show ip bgp` | 在 120s 内轮询，回显包含 `10.0.3.2` |
| 协议状态面 | DUTA：`show ip bgp` | 回显同时包含 `192.168.20.0/24`；`10.0.2.2`；`10.0.3.2` |
| 表项面 | DUTA：`show ip route 192.168.20.0/24` | 回显同时包含 `192.168.20.0/24`；`bgp` |
| 表项面 | DUTA：`show ip route 192.168.20.0/24` | 在 90s 内轮询，回显包含 `192.168.20.0/24` |
| 协议状态面 | DUTA：`show ip bgp` | 在 90s 内轮询，回显包含 `10.0.2.2` |
| 协议状态面 | DUTA：`show ip bgp` | 在 90s 内轮询，回显包含 `10.0.3.2` |
| 表项面 | DUTC：`show ip arp` | 在 30s 内轮询，回显包含 `192.168.20.10` |
| 协议报文面 | StreamPort.B 抓包字段匹配 | 期望接收报文：Ethernet 目的 MAC 2.2.2，源 MAC DUTC 路由 MAC，类型 0x0800；IPv4 192.168.10.10 → 192.168.20.10 |
| 转发面 | StreamPort.B 抓包计数统计 | 匹配报文数量 = 10 个 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

DUTA：

```text
configure terminal
no router bgp 65001
interface PortA
no ip address
switchport
exit
interface PortB
no ip address
switchport
exit
interface PortC
no ip address
switchport
exit
interface PortD
no ip address
switchport
end
```

DUTB：

```text
configure terminal
no router bgp 65002
interface PortA
no shutdown
no ip address
switchport
exit
interface PortB
no shutdown
no ip address
switchport
end
```

DUTC：

```text
configure terminal
no router bgp 65003
no arp 192.168.20.10
interface PortA
no ip address
switchport
exit
interface PortB
no ip address
switchport
exit
interface PortC
no ip address
switchport
exit
interface PortD
no ip address
switchport
end
```

清理后检查：

- 在 DUTA、DUTB、DUTC 执行 `show running-config`，确认 4.1 与 4.2 中新增的配置对象均已删除，残留对象数 = 0。
- 清理命令返回成功，无 `% Invalid input`、`% Incomplete command` 等错误回显。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 步骤：基线 / 下发初始配置 | 所有配置命令均被接受，无错误回显 |  |  |  |
| 步骤：基线 / 清除历史统计 | 命令执行成功，统计清零 |  |  |  |
| 步骤：基线 / 清除历史统计 | 命令执行成功，统计清零 |  |  |  |
| 步骤：基线 / 清除历史统计 | 命令执行成功，统计清零 |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `10.0.1.2`、`BGP state = Established` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `10.0.2.2`、`BGP state = Established` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `10.0.3.2`、`BGP state = Established` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 120s 内轮询，回显包含 `192.168.20.0/24` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 120s 内轮询，回显包含 `10.0.2.2` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 120s 内轮询，回显包含 `10.0.3.2` |  |  |  |
| 步骤：基线 / 查询并校验 | 回显同时包含 `192.168.20.0/24`；`10.0.2.2`；`10.0.3.2` |  |  |  |
| 步骤：基线 / 查询并校验 | 回显同时包含 `192.168.20.0/24`；`bgp` |  |  |  |
| 步骤：触发 / 下发触发/恢复配置 | 命令均被接受，设备进入下一观测状态 |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `192.168.20.0/24` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `10.0.2.2` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `10.0.3.2` |  |  |  |
| 步骤：观测 / 查询并校验 | 回显同时包含 `192.168.20.0/24`；`10.0.2.2`；`10.0.3.2` |  |  |  |
| 步骤：观测 / 查询并校验 | 回显同时包含 `192.168.20.0/24`；`bgp` |  |  |  |
| 步骤：触发 / 下发触发/恢复配置 | 命令均被接受，设备进入下一观测状态 |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 30s 内轮询，回显包含 `192.168.20.10` |  |  |  |
| 步骤：发送 / 开启抓包 | 抓包会话启动并进入监听状态 |  |  |  |
| 步骤：发送 / 发送流量 | 报文按 4.3 参数发送并进入统计 |  |  |  |
| 步骤：观测 / 校验接收报文 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面判据 |  |  |  |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 观测：协议状态面 / DUTA：`show ip bgp neighbors` | 在 90s 内轮询，回显包含 `10.0.1.2`、`BGP state = Established` |  |  |  |
| 观测：协议状态面 / DUTA：`show ip bgp neighbors` | 在 90s 内轮询，回显包含 `10.0.2.2`、`BGP state = Established` |  |  |  |
| 观测：协议状态面 / DUTA：`show ip bgp neighbors` | 在 90s 内轮询，回显包含 `10.0.3.2`、`BGP state = Established` |  |  |  |
| 观测：表项面 / DUTA：`show ip route 192.168.20.0/24` | 在 120s 内轮询，回显包含 `192.168.20.0/24` |  |  |  |
| 观测：协议状态面 / DUTA：`show ip bgp` | 在 120s 内轮询，回显包含 `10.0.2.2` |  |  |  |
| 观测：协议状态面 / DUTA：`show ip bgp` | 在 120s 内轮询，回显包含 `10.0.3.2` |  |  |  |
| 观测：协议状态面 / DUTA：`show ip bgp` | 回显同时包含 `192.168.20.0/24`；`10.0.2.2`；`10.0.3.2` |  |  |  |
| 观测：表项面 / DUTA：`show ip route 192.168.20.0/24` | 回显同时包含 `192.168.20.0/24`；`bgp` |  |  |  |
| 观测：表项面 / DUTA：`show ip route 192.168.20.0/24` | 在 90s 内轮询，回显包含 `192.168.20.0/24` |  |  |  |
| 观测：协议状态面 / DUTA：`show ip bgp` | 在 90s 内轮询，回显包含 `10.0.2.2` |  |  |  |
| 观测：协议状态面 / DUTA：`show ip bgp` | 在 90s 内轮询，回显包含 `10.0.3.2` |  |  |  |
| 观测：表项面 / DUTC：`show ip arp` | 在 30s 内轮询，回显包含 `192.168.20.10` |  |  |  |
| 观测：协议报文面 / StreamPort.B 抓包字段匹配 | 期望接收报文：Ethernet 目的 MAC 2.2.2，源 MAC DUTC 路由 MAC，类型 0x0800；IPv4 192.168.10.10 → 192.168.20.10 |  |  |  |
| 观测：转发面 / StreamPort.B 抓包计数统计 | 匹配报文数量 = 10 个 |  |  |  |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
