# VRF 场景下 OSPF LFA 与 BFD 联动保护切换时 1 包/ms 流量丢包少于 50 个

## 1. 基本信息

- 用例编号：`0240`
- 用例标题：VRF 场景下 OSPF LFA 与 BFD 联动保护切换时 1 包/ms 流量丢包少于 50 个
- 所属特性 / 分组：`05-IP_ROUTE` / `OSPF配置` / `OSPF LFA`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 支持 `ip vrf`、`router ospf <id> vrf <name>`、OSPF LFA 和 OSPF BFD；拓扑后端：能建立四设备环及测试仪接入链路；测试仪：支持 burst 发送与抓包计数 |
| 软件版本 | 接受本用例命令 |
| License | 无 |
| 端口数量 | 每台 DUT 至少 2 个三层接口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
                          +--------+                   +--------+
  StreamPort.A <=> PortB--|  DUTA  |--PortA <=> PortA--|  DUTB  |
                          +---+----+                   +---+----+
                              |                            |
                            PortD                        PortB
                              |                            |
                            PortD                        PortB
                              |                            |
                          +---+----+                   +---+----+
                          |  DUTD  |--PortC <=> PortC--|  DUTC  |
                          +--------+                   +---+----+
                                                           |
                                                          PortA
                                                           |
                                                      StreamPort.B
```

| 链路 | 网段 | 端点地址 | 开销 |
| --- | --- | --- | --- |
| 逻辑端口 A ↔ DUTA PortB | 198.51.100.0/24 | A 侧 198.51.100.1，测试仪 198.51.100.2 | 1 |
| A-B | 10.0.12.0/24 | A=10.0.12.1，B=10.0.12.2 | 1 / 1 |
| B-C | 10.0.23.0/24 | B=10.0.23.1，C=10.0.23.2 | 1 / 1 |
| C-D | 10.0.34.0/24 | C=10.0.34.1，D=10.0.34.2 | 1 / 1 |
| D-A | 10.0.41.0/24 | D=10.0.41.1，A=10.0.41.2 | 10 / 10 |
| DUTC PortA ↔ 逻辑端口 B | 203.0.113.0/24 | C 侧 203.0.113.1，测试仪 203.0.113.2 | 1 |
| Loopback0 | 主机路由 | A=1.1.1.1/32，B=2.2.2.2/32，C=3.3.3.3/32，D=4.4.4.4/32 | 1 |

## 3. 预置条件

### 3.1 初始状态

- 初始状态：接口处于默认二层状态；VRF、OSPF 进程、Loopback、L3 地址、接口开销、静态 ARP 和 LFA 配置为空；拓扑后端已建立并启用四设备环及两个测试仪接入链路

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
ip vrf vpn1
exit
interface PortA
no switchport
no shutdown
ip vrf forwarding vpn1
ip address 10.0.12.1/24
ip ospf network point-to-point
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface PortB
no switchport
no shutdown
ip vrf forwarding vpn1
ip address 198.51.100.1/24
exit
interface PortD
no switchport
no shutdown
ip vrf forwarding vpn1
ip address 10.0.41.2/24
ip ospf network point-to-point
ip ospf cost 10
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface loopback0
ip vrf forwarding vpn1
ip address 1.1.1.1/32
no shutdown
exit
router ospf 100 vrf vpn1
router-id 1.1.1.1
network 10.0.12.0/24 area 0
network 10.0.41.0/24 area 0
network 1.1.1.1/32 area 0
fast-reroute per-prefix enable
exit
end
```

DUTB：

```text
configure terminal
ip vrf vpn1
exit
interface PortA
no switchport
no shutdown
ip vrf forwarding vpn1
ip address 10.0.12.2/24
ip ospf network point-to-point
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface PortB
no switchport
no shutdown
ip vrf forwarding vpn1
ip address 10.0.23.1/24
ip ospf network point-to-point
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface loopback0
ip vrf forwarding vpn1
ip address 2.2.2.2/32
no shutdown
exit
router ospf 100 vrf vpn1
router-id 2.2.2.2
network 10.0.12.0/24 area 0
network 10.0.23.0/24 area 0
network 2.2.2.2/32 area 0
fast-reroute per-prefix enable
exit
end
```

DUTC：

```text
configure terminal
ip vrf vpn1
exit
interface PortA
no switchport
no shutdown
ip vrf forwarding vpn1
ip address 203.0.113.1/24
exit
interface PortB
no switchport
no shutdown
ip vrf forwarding vpn1
ip address 10.0.23.2/24
ip ospf network point-to-point
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface PortC
no switchport
no shutdown
ip vrf forwarding vpn1
ip address 10.0.34.1/24
ip ospf network point-to-point
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface loopback0
ip vrf forwarding vpn1
ip address 3.3.3.3/32
no shutdown
exit
arp vrf vpn1 203.0.113.2 0002.0002.0002
router ospf 100 vrf vpn1
router-id 3.3.3.3
network 10.0.23.0/24 area 0
network 10.0.34.0/24 area 0
network 203.0.113.0/24 area 0
network 3.3.3.3/32 area 0
fast-reroute per-prefix enable
exit
end
```

DUTD：

```text
configure terminal
ip vrf vpn1
exit
interface PortC
no switchport
no shutdown
ip vrf forwarding vpn1
ip address 10.0.34.2/24
ip ospf network point-to-point
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface PortD
no switchport
no shutdown
ip vrf forwarding vpn1
ip address 10.0.41.1/24
ip ospf network point-to-point
ip ospf cost 10
bfd interval mintx 3 minrx 3 multiplier 3
ip ospf bfd
exit
interface loopback0
ip vrf forwarding vpn1
ip address 4.4.4.4/32
no shutdown
exit
router ospf 100 vrf vpn1
router-id 4.4.4.4
network 10.0.34.0/24 area 0
network 10.0.41.0/24 area 0
network 4.4.4.4/32 area 0
fast-reroute per-prefix enable
exit
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| VRF 进程基线 | VRF 进程基线 | `show ip ospf 100` | 四台设备均显示 `Process bound to VRF vpn1` |
| 邻居基线检查 | 邻居基线检查 | `show ip ospf neighbor` | 四台设备邻居均为 `Full` |
| BFD 会话基线 | BFD 会话基线 | `show bfd session detail` | 四台设备各两条 OSPF BFD 会话均为 `Session State : Up`，且 `vrf : vpn1` |
| 主路径基线 | 主路径基线 | `show ip route vrf vpn1 203.0.113.2` | 下一跳为 `10.0.12.2` |
| LFA 保护基线 | LFA 保护基线 | `show ip ospf 100 fast-reroute per-prefix` | 目标前缀 `203.0.113.0/24` 出现在明细表，且备份下一跳为 `10.0.41.1` |
| 启动流量发送与抓包 | 启动流量发送与抓包 | 见 4.3 | 发送 5000 个报文，接收端开始计数 |
| 注入 A-B 主链路故障 | 注入 A-B 主链路故障 | 见 4.3 | 流量切换到 A-D-C，丢包少于 50 个 |
| 恢复 A-B 主链路 | 恢复 A-B 主链路 | 见 4.4 | VRF 内路由回切到 `10.0.12.2` |
| 恢复 | A-B 主链路恢复 | DUTB `PortA` 执行 `no shutdown` | `show ip route vrf vpn1 203.0.113.2` 下一跳回到 `10.0.12.2`，LFA 备份重新可用 |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |
| 观测 | 观测与判定 | 按 4.4 执行 | 见 4.4 判据 |

### 4.3 流量参数

- 发送方式：无
- 发送端口：
- 接收端口：-
- 报文特征（含帧长）：无；帧长按测试仪默认
- 发送模式与速率：Burst，每 burst 1 个包，burst 间隔 1ms
- 发送数量 / 时长：无

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| VRF 绑定面 | `show ip ospf 100` | 四台设备均显示 `Process bound to VRF vpn1` |
| 协议状态面 | `show ip ospf neighbor` | 故障前四台设备邻居均为 `Full` |
| BFD 会话面 | `show bfd session detail` | 故障前各条 OSPF BFD 会话为 `Session State : Up`，`vrf : vpn1` |
| LFA 明细面 | `show ip ospf 100 fast-reroute per-prefix` | `203.0.113.0/24` 出现在明细表，备份下一跳为 `10.0.41.1` |
| 表项面 | `show ip route vrf vpn1 203.0.113.2` | 故障前 `10.0.12.2`；故障后 `10.0.41.1`；恢复后 `10.0.12.2` |
| 转发面 | 逻辑端口 B 抓包统计 | 发送 5000 个，接收匹配大于 4950 个，丢包小于 50 个 |
| 恢复 / 资源面 | 恢复后再次查询 VRF 路由与 LFA | 主路径回到 `10.0.12.2`，备份下一跳仍为 `10.0.41.1` |

判定规则：

- 4.2 步骤 1 至 5 全部满足：四台设备 OSPF 进程绑定 `vpn1`，邻居 `Full`，BFD 会话 `Up`，VRF 主路径下一跳为 `10.0.12.2`，`203.0.113.0/24` 的备份下一跳为 `10.0.41.1`。
- 4.3 流量发送满足：发送 5000 个，接收匹配大于 4950 个，丢包小于 50 个，折算切换中断时间小于 50ms；切换后 VRF 内 `203.0.113.2` 下一跳为 `10.0.41.1`。
- 4.4 恢复后 VRF 内 `203.0.113.2` 下一跳回到 `10.0.12.2`，LFA 备份重新可用。

## 5. 清理

DUTA/DUTB/DUTC/DUTD 按各自接口、开销、静态 ARP、Loopback 和 VRF 对称执行，以 DUTA 为例：

```text
configure terminal
no router ospf 100
interface PortA
no shutdown
no ip ospf bfd
no bfd interval
no ip ospf network
no ip address
no ip vrf forwarding
switchport
exit
interface PortB
no shutdown
no ip address
no ip vrf forwarding
switchport
exit
interface PortD
no shutdown
no ip ospf cost
no ip ospf bfd
no bfd interval
no ip ospf network
no ip address
no ip vrf forwarding
switchport
exit
interface loopback0
no ip address
no ip vrf forwarding
no shutdown
exit
no interface loopback0
no ip vrf vpn1
end
```

DUTC 还需要执行 `no arp vrf vpn1 203.0.113.2`，并在删除 VRF 之前完成。

清理后检查：

```text
show running-config | include router ospf
show running-config | include fast-reroute
show running-config | include ip ospf cost
show running-config | include ip ospf bfd
show running-config | include bfd interval
show ip vrf
show ip ospf processes-count
```

- 现场保留：默认清理。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| VRF 绑定面 | 见 4.4 判据 |  |  |  |
| 协议状态面 | 见 4.4 判据 |  |  |  |
| BFD 会话面 | 见 4.4 判据 |  |  |  |
| LFA 明细面 | 见 4.4 判据 |  |  |  |
| 表项面 | 见 4.4 判据 |  |  |  |
| 转发面 | 见 4.4 判据 |  |  |  |
| 恢复 / 资源面 | 见 4.4 判据 |  |  |  |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0240` |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
