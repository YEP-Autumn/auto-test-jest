# 01-bgp_multiple_instance BGP多实例

- 脚本目录：`test/feature/05-IP_ROUTE/07-bgp/01-bgp_multiple_instance/`
- 用例文档目录：`docs/test-cases/feature/05-IP_ROUTE/07-bgp/01-bgp_multiple_instance/`
- 脚本数量：29
- 用例文档数量：29
- 上级索引：[README.md](../README.md)

## 子目录索引

| 子目录 | 目录索引 | 脚本数量 | 用例文档数量 |
| --- | --- | --- | --- |
| `cli/` | [`cli/README.md`](cli/README.md) | 1 | 1 |
| `func/` | [`func/README.md`](func/README.md) | 22 | 22 |
| `neg/` | — | 2 | 2 |
| `traffic/` | — | 4 | 4 |

## 脚本

当前目录无直属脚本。

## 设计文档

| 类型 | 序号 | 标题 | 文档 |
| --- | --- | --- | --- |
| cli | 0010 | 创建 BGP 实例并配置 router-id 后运行配置包含实例 | [0010-IP_ROUTE-BGP_MULTIPLE_INSTANCE_CLI.md](cli/0010-IP_ROUTE-BGP_MULTIPLE_INSTANCE_CLI.md) |
| neg | 0010 | BGP CLI 变体拒绝 AS 号 0 | [0010-IP_ROUTE-BGP_MULTIPLE_INSTANCE_NEG.md](neg/0010-IP_ROUTE-BGP_MULTIPLE_INSTANCE_NEG.md) |
| neg | 0020 | BGP AS 号超出 32 位范围被拒绝 | [0020-IP_ROUTE-BGP_MULTIPLE_INSTANCE_NEG.md](neg/0020-IP_ROUTE-BGP_MULTIPLE_INSTANCE_NEG.md) |
| func | 0010 | BGP 多实例基础场景矩阵（不同 AS / 相同 AS / EBGP） | [0010-IP_ROUTE-BGP_MULTIPLE_INSTANCE_FUN.md](func/0010-IP_ROUTE-BGP_MULTIPLE_INSTANCE_FUN.md) |
| func | 0020 | 测试BGP多实例和同一设备建立连接 | [0020-IP_ROUTE-BGP_MULTIPLE_INSTANCE_FUN.md](func/0020-IP_ROUTE-BGP_MULTIPLE_INSTANCE_FUN.md) |
| func | 0030 | 测试BGP多实例状态相互独立 | [0030-IP_ROUTE-BGP_MULTIPLE_INSTANCE_FUN.md](func/0030-IP_ROUTE-BGP_MULTIPLE_INSTANCE_FUN.md) |
| func | 0040 | 测试BGP多实例 Network 通告路由 只在自身实例中生效 | [0040-IP_ROUTE-BGP_MULTIPLE_INSTANCE_FUN.md](func/0040-IP_ROUTE-BGP_MULTIPLE_INSTANCE_FUN.md) |
| func | 0050 | 测试BGP多实例 接收的路由只出现在自身的BGP表中 | [0050-IP_ROUTE-BGP_MULTIPLE_INSTANCE_FUN.md](func/0050-IP_ROUTE-BGP_MULTIPLE_INSTANCE_FUN.md) |
| func | 0060 | 测试BGP多实例路由引入功能只在自身实例生效 | [0060-IP_ROUTE-BGP_MULTIPLE_INSTANCE_FUN.md](func/0060-IP_ROUTE-BGP_MULTIPLE_INSTANCE_FUN.md) |
| func | 0070 | 测试BGP多实例配置router-id | [0070-IP_ROUTE-BGP_MULTIPLE_INSTANCE_FUN.md](func/0070-IP_ROUTE-BGP_MULTIPLE_INSTANCE_FUN.md) |
| func | 0080 | 测试BGP多实例路由同步到主路由表 | [0080-IP_ROUTE-BGP_MULTIPLE_INSTANCE_FUN.md](func/0080-IP_ROUTE-BGP_MULTIPLE_INSTANCE_FUN.md) |
| func | 0090 | 测试BGP多实例配置邻居route-map功能 | [0090-IP_ROUTE-BGP_MULTIPLE_INSTANCE_FUN.md](func/0090-IP_ROUTE-BGP_MULTIPLE_INSTANCE_FUN.md) |
| func | 0100 | 测试BGP多实例Local-Preference功能 | [0100-IP_ROUTE-BGP_MULTIPLE_INSTANCE_FUN.md](func/0100-IP_ROUTE-BGP_MULTIPLE_INSTANCE_FUN.md) |
| func | 0110 | 测试BGP多实例Next-hop功能 | [0110-IP_ROUTE-BGP_MULTIPLE_INSTANCE_FUN.md](func/0110-IP_ROUTE-BGP_MULTIPLE_INSTANCE_FUN.md) |
| func | 0120 | 测试BGP多实例配置邻居default-originate功能 | [0120-IP_ROUTE-BGP_MULTIPLE_INSTANCE_FUN.md](func/0120-IP_ROUTE-BGP_MULTIPLE_INSTANCE_FUN.md) |
| func | 0130 | 测试BGP多实例绑定VRF | [0130-IP_ROUTE-BGP_MULTIPLE_INSTANCE_FUN.md](func/0130-IP_ROUTE-BGP_MULTIPLE_INSTANCE_FUN.md) |
| func | 0140 | 测试BGP多实例IPv4 Unicast邻居会话状态隔离 | [0140-IP_ROUTE-BGP_MULTIPLE_INSTANCE_FUN.md](func/0140-IP_ROUTE-BGP_MULTIPLE_INSTANCE_FUN.md) |
| func | 0150 | 测试BGP多实例IPv6 Unicast邻居会话状态隔离 | [0150-IP_ROUTE-BGP_MULTIPLE_INSTANCE_FUN.md](func/0150-IP_ROUTE-BGP_MULTIPLE_INSTANCE_FUN.md) |
| func | 0160 | 测试BGP多实例VPNv4地址族 | [0160-IP_ROUTE-BGP_MULTIPLE_INSTANCE_FUN.md](func/0160-IP_ROUTE-BGP_MULTIPLE_INSTANCE_FUN.md) |
| func | 0170 | 测试bgp多实例 ebgp underlay 叠加 ibgp evpn路由 | [0170-IP_ROUTE-BGP_MULTIPLE_INSTANCE_FUN.md](func/0170-IP_ROUTE-BGP_MULTIPLE_INSTANCE_FUN.md) |
| func | 0180 | 测试BGP多实例配置BFD检测 | [0180-IP_ROUTE-BGP_MULTIPLE_INSTANCE_FUN.md](func/0180-IP_ROUTE-BGP_MULTIPLE_INSTANCE_FUN.md) |
| func | 0190 | 测试BGP多实例配置 VXLAN L3 EVPN | [0190-IP_ROUTE-BGP_MULTIPLE_INSTANCE_FUN.md](func/0190-IP_ROUTE-BGP_MULTIPLE_INSTANCE_FUN.md) |
| func | 0200 | 测试BGP多实例配置 ipv4 地址族路由重分布 | [0200-IP_ROUTE-BGP_MULTIPLE_INSTANCE_FUN.md](func/0200-IP_ROUTE-BGP_MULTIPLE_INSTANCE_FUN.md) |
| func | 0210 | 测试BGP多实例配置 ipv6 地址族路由重分布 | [0210-IP_ROUTE-BGP_MULTIPLE_INSTANCE_FUN.md](func/0210-IP_ROUTE-BGP_MULTIPLE_INSTANCE_FUN.md) |
| func | 0220 | 配置多实例 view 与 VRF 后设备应隔离各实例 BGP 路由和状态 | [0220-IP_ROUTE-BGP_MULTIPLE_INSTANCE_FUN.md](func/0220-IP_ROUTE-BGP_MULTIPLE_INSTANCE_FUN.md) |
| traffic | 0010 | 测试BGP多实例配置 VXLAN L2 EVPN | [0010-IP_ROUTE-BGP_MULTIPLE_INSTANCE_TRAFFIC.md](traffic/0010-IP_ROUTE-BGP_MULTIPLE_INSTANCE_TRAFFIC.md) |
| traffic | 0020 | BGP 邻居故障后路由重建并经备用链路转发到 C | [0020-IP_ROUTE-BGP_MULTIPLE_INSTANCE_TRAFFIC.md](traffic/0020-IP_ROUTE-BGP_MULTIPLE_INSTANCE_TRAFFIC.md) |
| traffic | 0030 | BGP 三角形拓扑形成 ECMP 且中间节点故障后仍可转发 | [0030-IP_ROUTE-BGP_MULTIPLE_INSTANCE_TRAFFIC.md](traffic/0030-IP_ROUTE-BGP_MULTIPLE_INSTANCE_TRAFFIC.md) |
| traffic | 0040 | 配置多实例或 VRF 后不同实例测试仪流量应隔离转发不串通 | [0040-IP_ROUTE-BGP_MULTIPLE_INSTANCE_TRAFFIC.md](traffic/0040-IP_ROUTE-BGP_MULTIPLE_INSTANCE_TRAFFIC.md) |
