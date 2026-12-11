# 03-ETHERNET 功能点与用例覆盖

- 适用模块：`03-ETHERNET` 以太网
- 参考：`docs/references/XXX_UG_md/03_以太网配置指导.md`、`docs/references/XXX_commands_md/ch3_以太网命令.md`
- 说明：当前环境不支持的 `group-speed`、需要双机 peer-link 的 MLAG 标记 `Blocked`。

## 1. 3.1 接口配置

| # | 功能点 | 用例 | 状态 |
| --- | --- | --- | --- |
| 1 | 接口速率与双工 | `0010-ETHERNET-INTERFACE.test.ts` | 覆盖 |
| 2 | 接口描述 | `0020-ETHERNET-INTERFACE.test.ts` | 覆盖 |
| 3 | 三层接口 MTU | `0020-ETHERNET-INTERFACE.test.ts` | 覆盖 |
| 4 | 接口 shutdown / no shutdown | `0030-ETHERNET-INTERFACE.test.ts` | 覆盖 |
| 5 | 接口状态与统计查询 | `0010`、`0030` | 覆盖 |

## 2. 3.2 接口组速率

| # | 功能点 | 用例 | 状态 |
| --- | --- | --- | --- |
| 1 | `group-speed` 配置 | `neg/0010-ETHERNET-INTERFACE_GROUP_RATE_NEG.test.ts` | Blocked（当前接口返回 Unsupported CLI） |
| 2 | 接口组成员查询 | `neg/0010-ETHERNET-INTERFACE_GROUP_RATE_NEG.test.ts` | 覆盖 |

## 3. 3.3 三层接口

### 3.1 路由端口

| # | 功能点 | 用例 | 状态 |
| --- | --- | --- | --- |
| 1 | 路由端口 IP 地址与本机可达 | `02-routed_port/0010-ETHERNET-ROUTED_PORT.test.ts` | 覆盖 |
| 2 | 路由端口描述/MTU/ARP 定时器 | `02-routed_port/0020-ETHERNET-ROUTED_PORT.test.ts` | 覆盖 |
| 3 | 路由端口三层转发 | `02-routed_port/0030-ETHERNET-ROUTED_PORT_TRAFFIC.test.ts` | 覆盖（流量） |

### 3.2 VLAN 三层接口（SVI）

| # | 功能点 | 用例 | 状态 |
| --- | --- | --- | --- |
| 1 | SVI 地址与 access 端口绑定 | `03-vlan_interface/0010-ETHERNET-VLAN_INTERFACE.test.ts` | 覆盖 |
| 2 | SVI 描述/MTU/ARP/shutdown | `03-vlan_interface/0020-ETHERNET-VLAN_INTERFACE.test.ts` | 覆盖 |
| 3 | SVI 跨 VLAN 路由转发 | `03-vlan_interface/0030-ETHERNET-VLAN_INTERFACE_TRAFFIC.test.ts` | 覆盖（流量） |
| 4 | SVI VRRP 主备选举 | `03-vlan_interface/0040-ETHERNET-VLAN_INTERFACE.test.ts` | 覆盖 |

### 3.3 VLAN 子接口

| # | 功能点 | 用例 | 状态 |
| --- | --- | --- | --- |
| 1 | VLAN 子接口创建与终结 | 既有 `0010` | 覆盖 |
| 2 | 子接口统计查看/清除 | 既有 `0020` | 覆盖 |
| 3 | AGG 接口子接口 | 既有 `0030` | 覆盖 |
| 4 | 子接口 MTU | 既有 `0060` | 覆盖 |
| 5 | 子接口 DHCP Client/Relay/Server | 既有 `0070~0090` | 覆盖 |
| 6 | 子接口 IPv4 静态路由/RIP/OSPF/BGP/ISIS | 既有 `0100~0140` | 覆盖 |
| 7 | 子接口 PBR/IGMP/PIM/ACL | 既有 `0150~0190` | 覆盖 |
| 8 | 子接口 IPv6 地址/路由/OSPFv3/RIPng/PBR/MLD/PIMv6 | 既有 `0200~0270` | 覆盖 |
| 9 | 子接口 VRF/VRRP/BFD/MPLS | 既有 `0280~0320` | 覆盖 |
| 10 | 子接口 ARP 超时与重试间隔 | `0330-ETHERNET-VLAN_SUBIF.test.ts` | 覆盖 |
| 11 | 子接口描述与 shutdown 状态 | `0340-ETHERNET-VLAN_SUBIF.test.ts` | 覆盖 |
| 12 | VLAN 子接口 DHCPv6 Relay | 既有 `0210` | Blocked（既有 skip） |

## 4. 3.4 接口 Errdisable

| # | 功能点 | 用例 | 状态 |
| --- | --- | --- | --- |
| 1 | link-flap 检测使能 | `0010-ETHERNET-INTERFACE_ERRDISABLE.test.ts` | 覆盖 |
| 2 | Errdisable 恢复定时器 | `0020-ETHERNET-INTERFACE_ERRDISABLE.test.ts` | 覆盖 |

## 5. 3.5 MAC 表

| # | 功能点 | 用例 | 状态 |
| --- | --- | --- | --- |
| 1 | MAC 老化时间 | `0010-ETHERNET-MAC_TABLE.test.ts` | 覆盖 |
| 2 | 静态 MAC 表项 | — | Blocked（当前版本命令语法不匹配） |

## 6. 3.6 VLAN

| # | 功能点 | 用例 | 状态 |
| --- | --- | --- | --- |
| 1 | 创建/删除 VLAN | `0010-ETHERNET-VLAN.test.ts` | 覆盖 |
| 2 | VLAN 名称 | `0020-ETHERNET-VLAN.test.ts` | 覆盖 |
| 3 | Trunk 允许 VLAN | `0020-ETHERNET-VLAN.test.ts` | 覆盖 |
| 4 | Access/Trunk 端口模式 | `0020-ETHERNET-VLAN.test.ts` | 覆盖 |
| 5 | 同 VLAN 转发（正例） | `0030-ETHERNET-VLAN_TRAFFIC.test.ts` | 覆盖（流量） |
| 6 | 跨 VLAN 隔离（反例） | `0040-ETHERNET-VLAN_TRAFFIC.test.ts` | 覆盖（流量） |

## 7. 3.7 Voice VLAN

| # | 功能点 | 用例 | 状态 |
| --- | --- | --- | --- |
| 1 | 全局 Voice VLAN 与接口使能 | `0010-ETHERNET-VOICE_VLAN.test.ts` | 覆盖 |
| 2 | Voice VLAN 安全模式与厂商 OUI | `0020-ETHERNET-VOICE_VLAN.test.ts` | 覆盖 |
| 3 | Voice VLAN CoS | — | Blocked（全局使能后禁止修改） |

## 8. 3.8 VLAN 划分

| # | 功能点 | 用例 | 状态 |
| --- | --- | --- | --- |
| 1 | VLAN 分类规则/规则组/接口激活 | `0010-ETHERNET-VLAN_ASSIGNMENT.test.ts` | 覆盖 |
| 2 | 多规则与 default-action drop | `0020-ETHERNET-VLAN_ASSIGNMENT.test.ts` | 覆盖 |

## 9. 3.9 VLAN 映射

| # | 功能点 | 用例 | 状态 |
| --- | --- | --- | --- |
| 1 | 单层/双层/out-of-range 映射配置 | 既有 `0010-ETHERNET-VLAN_MAPPING.test.ts` | 覆盖 |
| 2 | 单层/双层/out-of-range 流量转换 | 既有 `0020-ETHERNET-VLAN_MAPPING.test.ts` | 覆盖（流量） |
| 3 | 映射表负向配置校验 | 既有 `0030-ETHERNET-VLAN_MAPPING.test.ts` | 覆盖（反例） |
| 4 | raw-vlan 范围映射 | `0040-ETHERNET-VLAN_MAPPING.test.ts` | 覆盖 |
| 5 | 1to1 / 2to1 / 1to2 VLAN 转换与 QinQ | 既有 `0010~0060-ETHERNET-DOT1Q_TUNNEL.test.ts` | 覆盖（流量） |
| 6 | miss-forward / 未命中处理 | 既有 `0070/0100` | 覆盖（流量） |
| 7 | 未命中且无 out-of-range 时丢弃（反例） | `0110-ETHERNET-DOT1Q_TUNNEL_TRAFFIC.test.ts` | 覆盖（流量） |

## 10. 3.10 链路聚合

| # | 功能点 | 用例 | 状态 |
| --- | --- | --- | --- |
| 1 | 静态聚合组创建 | `0010-ETHERNET-LINK_AGGREGATION.test.ts` | 覆盖 |
| 2 | 聚合组查询与成员状态 | `0010-ETHERNET-LINK_AGGREGATION.test.ts` | 覆盖 |
| 3 | LACP 动态聚合 | — | Blocked（当前版本无 dynamic-channel-group 命令） |

## 11. 3.11 流量控制

| # | 功能点 | 用例 | 状态 |
| --- | --- | --- | --- |
| 1 | 发送/接收流控使能与关闭 | `0010-ETHERNET-FLOW_CONTROL.test.ts` | 覆盖 |

## 12. 3.12 风暴控制

| # | 功能点 | 用例 | 状态 |
| --- | --- | --- | --- |
| 1 | unicast/multicast/broadcast level/pps shutdown | 既有 `0010~0060-ACTION_SHUTDOWN` | 覆盖（流量） |
| 2 | 已处于风暴状态时开启 shutdown | 既有 `0070-ACTION_SHUTDOWN` | 覆盖 |
| 3 | 关闭 action 后恢复 errdisable | 既有 `0080-ACTION_SHUTDOWN` | 覆盖 |
| 4 | 未达到限速不触发 shutdown（反例） | `0090-ETHERNET-ACTION_SHUTDOWN.test.ts` | 覆盖（流量） |
| 5 | Rising/Falling Trap 全类型覆盖 | 既有 `0010~0120-ACTION_TRAP` | 覆盖（流量） |
| 6 | storm-control errdisable 自动恢复 | 既有 `0010-RECOVERY_ERRDISABLE` | 覆盖 |

## 13. 3.13 环路检测

| # | 功能点 | 用例 | 状态 |
| --- | --- | --- | --- |
| 1 | 接口环路检测使能 | `0010-ETHERNET-LOOP_DETECTION.test.ts` | 覆盖 |
| 2 | 报文间隔与状态查询 | `0020-ETHERNET-LOOP_DETECTION.test.ts` | 覆盖 |
| 3 | 动作/恢复时间 | — | Blocked（当前版本命令不支持） |

## 14. 3.14 二层协议隧道

| # | 功能点 | 用例 | 状态 |
| --- | --- | --- | --- |
| 1 | 全局 L2 协议隧道使能 | `0010-ETHERNET-L2_PROTOCOL_TUNNEL.test.ts` | 覆盖 |
| 2 | 接口协议丢弃动作 | `0020-ETHERNET-L2_PROTOCOL_TUNNEL.test.ts` | 覆盖 |

## 15. 3.15 MSTP

| # | 功能点 | 用例 | 状态 |
| --- | --- | --- | --- |
| 1 | STP/MSTP 模式切换 | `0010-ETHERNET-MSTP.test.ts` | 覆盖 |
| 2 | MST 修订号与实例 VLAN 映射 | `0020-ETHERNET-MSTP.test.ts` | 覆盖 |
| 3 | 区域名称配置 | — | Blocked（当前版本 `name` 命令不可用） |

## 16. 3.16 MLAG

| # | 功能点 | 用例 | 状态 |
| --- | --- | --- | --- |
| 1 | MLAG 建组与 peer-link | `0010-ETHERNET-MLAG.test.ts` | Blocked（单机无 peer） |

## 17. 3.17 HASH 负载均衡

| # | 功能点 | 用例 | 状态 |
| --- | --- | --- | --- |
| 1 | 用户自定义 HASH 字段 | `0010-ETHERNET-HASH_LOAD_BALANCE.test.ts` | 覆盖 |
| 2 | port-channel HASH 字段 | `0020-ETHERNET-HASH_LOAD_BALANCE.test.ts` | 覆盖 |

## 18. 3.18 PORT-XCONNECT

| # | 功能点 | 用例 | 状态 |
| --- | --- | --- | --- |
| 1 | 配置目的接口 | `0010-ETHERNET-PORT_XCONNECT.test.ts` | 覆盖 |
| 2 | 删除目的接口 | `0010-ETHERNET-PORT_XCONNECT.test.ts` | 覆盖 |
| 3 | PORT-XCONNECT 转发（正例） | `0020-ETHERNET-PORT_XCONNECT_TRAFFIC.test.ts` | 覆盖（流量） |
