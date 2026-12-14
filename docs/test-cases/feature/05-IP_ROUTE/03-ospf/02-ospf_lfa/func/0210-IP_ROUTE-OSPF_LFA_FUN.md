# 并行链路主链路恢复后 LFA 回切主路径，1 包/ms 流量回切丢包为 0

## 1. 基本信息

- 用例编号：`0210`
- 用例标题：并行链路主链路恢复后 LFA 回切主路径，1 包/ms 流量回切丢包为 0
- 所属特性 / 分组：`05-IP_ROUTE` / `OSPF配置` / `OSPF LFA`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 按实际执行环境填写；拓扑后端：能建立两设备双链路及两个测试仪接入链路；测试仪：支持 burst 发送与抓包计数 |
| 软件版本 | 接受本用例命令 |
| License | 无 |
| 端口数量 | 每台 DUT 至少 3 个三层接口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
                         +--------+                   +--------+
                         |        |--PortA <=> PortA--|        |
 StreamPort.A <=> PortD--|  DUTA  |                   |  DUTB  |--PortD <=> StreamPort.B
                         |        |--PortC <=> PortC--|        |
                         +--------+                   +--------+
```

| 链路 | 网段 | 端点地址 | 开销 |
| --- | --- | --- | --- |
| 逻辑端口 A ↔ DUTA PortD | 198.51.100.0/24 | A 侧 198.51.100.1，测试仪 198.51.100.2 | 1 |
| A-B 主链路 | 10.0.12.0/24 | A=10.0.12.1，B=10.0.12.2 | 1 / 1 |
| A-B 备链路 | 10.0.21.0/24 | A=10.0.21.1，B=10.0.21.2 | 10 / 10 |
| DUTB PortD ↔ 逻辑端口 B | 203.0.113.0/24 | B 侧 203.0.113.1，测试仪 203.0.113.2 | 1 |
| Loopback0 | 主机路由 | A=1.1.1.1/32，B=2.2.2.2/32 | 1 |

## 3. 预置条件

### 3.1 初始状态

- 初始状态：接口处于默认二层状态；OSPF 进程、Loopback、L3 地址、接口开销、静态 ARP 和 LFA 配置为空；拓扑后端已建立两设备双链路及两个测试仪接入链路

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
interface PortA
no switchport
no shutdown
ip address 10.0.12.1/24
ip ospf network point-to-point
ip ospf cost 1
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface PortC
no switchport
no shutdown
ip address 10.0.21.1/24
ip ospf network point-to-point
ip ospf cost 10
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface PortD
no switchport
no shutdown
ip address 198.51.100.1/24
exit
interface loopback0
ip address 1.1.1.1/32
no shutdown
exit
router ospf
network 10.0.12.0/24 area 0
network 10.0.21.0/24 area 0
network 1.1.1.1/32 area 0
fast-reroute per-prefix enable
exit
end
```

DUTB：

```text
configure terminal
interface PortA
no switchport
no shutdown
ip address 10.0.12.2/24
ip ospf network point-to-point
ip ospf cost 1
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface PortC
no switchport
no shutdown
ip address 10.0.21.2/24
ip ospf network point-to-point
ip ospf cost 10
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface PortD
no switchport
no shutdown
ip address 203.0.113.1/24
exit
interface loopback0
ip address 2.2.2.2/32
no shutdown
exit
arp 203.0.113.2 0002.0002.0002
router ospf
network 10.0.12.0/24 area 0
network 10.0.21.0/24 area 0
network 203.0.113.0/24 area 0
network 2.2.2.2/32 area 0
fast-reroute per-prefix enable
exit
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 邻居基线 | 邻居基线 | `show ip ospf neighbor` | 两台设备邻居均为 `Full` |
| 主路径基线 | 主路径基线 | `show ip route 203.0.113.2` | 下一跳为 `10.0.12.2` |
| LFA 保护基线 | LFA 保护基线 | `show ip ospf fast-reroute per-prefix` | `203.0.113.0/24` 备份下一跳为 `10.0.21.2` |
| 连通性基线 | 连通性基线 | `ping 2.2.2.2` | `0% packet loss` |
| 预注入故障 | 预注入故障 | DUTA `PortA` 执行 `shutdown` | 路由切到 `10.0.21.2`，`ping 2.2.2.2` 为 `0%` |
| 恢复主链路 | 恢复主链路 | DUTA `PortA` 执行 `no shutdown`，等待 10s | 邻接重建、路由回切 |
| 启动流量与抓包 | 启动流量与抓包 | 见 4.3 | 发送 40000 个报文，覆盖回切时刻 |
| 参数校验与收尾 | 参数校验与收尾 | 见 4.3 | 回切丢包数为 0 |
| 恢复 | A-B 主链路恢复 | DUTA `PortA` 执行 `no shutdown` | 路由回切 `10.0.12.2`，`ping 2.2.2.2` 为 `0% packet loss` |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |
| 观测 | 观测与判定 | 按 4.4 执行 | 见 4.4 判据 |

### 4.3 流量参数

- 发送方式：无
- 发送端口：
- 接收端口：-
- 报文特征（含帧长）：无；帧长按测试仪默认
- 发送模式与速率：Burst，每 burst 1 个包
- 发送数量 / 时长：无

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | `show ip ospf neighbor` | 故障前 `Full`；故障后 A-B 邻居中断；恢复后重新 `Full` |
| BFD 会话面 | `show bfd session detail` | 故障前两条 OSPF BFD 会话均为 `Up` |
| LFA 明细面 | `show ip ospf fast-reroute per-prefix` | 故障后备份下一跳为 `10.0.21.2`，恢复后回到基线 |
| 表项面 | `show ip route 203.0.113.2` | 故障后 `10.0.21.2`；恢复后 `10.0.12.2` |
| 转发面 | 逻辑端口 B 抓包统计、`ping 2.2.2.2` | 接收匹配数等于 40000；ping 丢包率为 0% |
| 恢复 / 资源面 | 恢复后路由与 LFA 明细 | 主路径和 LFA 备份均恢复 |

判定规则：

- 4.2 步骤 1 至 4 全部满足：邻居 `Full`，主路径下一跳为 `10.0.12.2`，备份下一跳为 `10.0.21.2`，`ping 2.2.2.2` 丢包率为 0%。
- 4.2 步骤 5 满足：关闭 `PortA` 后，`203.0.113.2` 下一跳为 `10.0.21.2`，`ping 2.2.2.2` 丢包率为 0%。
- 4.3 满足：发送 40000 个，接收匹配等于 40000 个，回切丢包数为 0；回切后下一跳为 `10.0.12.2`，`ping 2.2.2.2` 丢包率为 0%。
- 4.4 满足：LFA 备份明细恢复为 `10.0.21.2`。

## 5. 清理

DUTA：

```text
configure terminal
no router ospf
interface PortA
no shutdown
no ip ospf bfd
no bfd interval
no ip ospf cost
no ip ospf network
no ip address
switchport
exit
interface PortC
no shutdown
no ip ospf bfd
no bfd interval
no ip ospf cost
no ip ospf network
no ip address
switchport
exit
interface PortD
no shutdown
no ip address
switchport
exit
no interface loopback0
end
```

DUTB 按相同接口和 Loopback 对称执行，并删除静态 ARP：

```text
configure terminal
no router ospf
interface PortA
no shutdown
no ip ospf bfd
no bfd interval
no ip ospf cost
no ip ospf network
no ip address
switchport
exit
interface PortC
no shutdown
no ip ospf bfd
no bfd interval
no ip ospf cost
no ip ospf network
no ip address
switchport
exit
interface PortD
no shutdown
no ip address
switchport
exit
no arp 203.0.113.2
no interface loopback0
end
```

清理后检查：

```text
show running-config | include router ospf
show running-config | include fast-reroute
show running-config | include ip ospf cost
show running-config | include arp 203.0.113.2
show ip ospf processes-count
```

- 现场保留：默认清理。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 协议状态面 | 见 4.4 判据 |  |  |  |
| BFD 会话面 | 见 4.4 判据 |  |  |  |
| LFA 明细面 | 见 4.4 判据 |  |  |  |
| 表项面 | 见 4.4 判据 |  |  |  |
| 转发面 | 见 4.4 判据 |  |  |  |
| 恢复 / 资源面 | 见 4.4 判据 |  |  |  |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0210` |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
