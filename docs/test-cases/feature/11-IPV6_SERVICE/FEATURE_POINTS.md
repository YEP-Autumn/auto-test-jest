# 11-IPV6_SERVICE IPv6业务 功能点与场景清单

- 参考：`docs/references/XXX_UG_md/11_IPv6_业务配置指导.md`
- 说明：本文件列出 UG 二级子模块及其配置类功能点，并附当前已有用例；未列出的场景需继续补设计文档与用例。

## 1. 当前用例统计

| 二级子模块 | 当前用例数 | 当前用例 |
| --- | --- | --- |
| 01-ipv6_over_ipv4_tunnel IPv6 over IPv4隧道配置 | 6 | 配置 ISATAP IPv6 over IPv4 隧道后接口显示 IPv6/IP 封装；手动 IPv6 over IPv4 隧道显示 IPv6/IP 封装与目的地址；6to4 IPv6 over IPv4 隧道显示 6to4 封装；IPv6 over IPv4 隧道支持静态 IPv6 路由下一跳；非法隧道目的地址与非法隧道模式被拒绝；隧道接口显示封装、传输 MTU 与收发计数 |
| 02-ndp NDP配置 | 5 | 配置 IPv6 地址、ND 定时器与静态邻居后查询结果正确；NDP 支持 RA 间隔、生命周期、前缀与可达时间配置；NDP 支持 RA 间隔、DAD 次数与可达时间配置；show ipv6 interface 显示链路本地、全球地址与 ND 参数；非法 NDP RA 间隔 1 被拒绝 |
| 03-dhcpv6_relay DHCPv6 Relay配置 | 6 | DHCPv6 中继支持客户端与服务器之间的双向报文转发；DHCPv6 中继通过 Prefix Delegation 学习客户端路由；DHCPv6 Relay 支持 remote-id option 配置；DHCPv6 Relay 支持服务器组与接口绑定；DHCPv6 服务器组支持多个服务器地址；非法 DHCPv6 服务器地址被拒绝 |

## 2. UG 功能点清单

### 11.1 IPv6 over IPv4隧道配置  
- 配置手工隧道
- 配置6to4 隧道
- 配置6to4 中继
- 配置ISATAP 隧道

## 3. 场景补全规则

- 每个功能点至少设计：基线配置、正向验证、反向/边界验证。
- 对影响转发的功能点增加流量测试；无法构造流量的补充观测型用例。
- 每个新增场景同步新增设计文档，并更新本文件与模块 README。

