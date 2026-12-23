# 04-bgp_route_advertise BGP 路由发布与聚合

本目录存放 BGP 路由发布与聚合 的用例设计文档，测试内容清单见 [BGP_TEST_LIST.md](../BGP_TEST_LIST.md)。

## 设计文档

| 类型 | 序号 | 标题 | 文档 |
| --- | --- | --- | --- |
| cli | 0010 | 配置 aggregate-address 后设备应写入运行配置，删除后应无残留 | [0010-IP_ROUTE-BGP_ROUTE_ADVERTISE_CLI.md](cli/0010-IP_ROUTE-BGP_ROUTE_ADVERTISE_CLI.md) |
| cli | 0020 | 配置 neighbor default-originate 后设备应写入运行配置，删除后应无残留 | [0020-IP_ROUTE-BGP_ROUTE_ADVERTISE_CLI.md](cli/0020-IP_ROUTE-BGP_ROUTE_ADVERTISE_CLI.md) |
| cli | 0030 | 配置 network 后设备应写入运行配置，删除后应无残留 | [0030-IP_ROUTE-BGP_ROUTE_ADVERTISE_CLI.md](cli/0030-IP_ROUTE-BGP_ROUTE_ADVERTISE_CLI.md) |
| cli | 0040 | 配置 no network synchronization 后设备应写入运行配置，恢复默认后应无残留 | [0040-IP_ROUTE-BGP_ROUTE_ADVERTISE_CLI.md](cli/0040-IP_ROUTE-BGP_ROUTE_ADVERTISE_CLI.md) |
| cli | 0050 | 配置 synchronization 后设备应写入运行配置，删除后应无残留 | [0050-IP_ROUTE-BGP_ROUTE_ADVERTISE_CLI.md](cli/0050-IP_ROUTE-BGP_ROUTE_ADVERTISE_CLI.md) |
| func | 0010 | 配置 network 发布前缀后设备应在本地路由撤销时同步撤销该前缀 | [0010-IP_ROUTE-BGP_ROUTE_ADVERTISE_FUN.md](func/0010-IP_ROUTE-BGP_ROUTE_ADVERTISE_FUN.md) |
| func | 0020 | 配置 network 绑定 route-map 后设备应仅发布匹配路由 | [0020-IP_ROUTE-BGP_ROUTE_ADVERTISE_FUN.md](func/0020-IP_ROUTE-BGP_ROUTE_ADVERTISE_FUN.md) |
| func | 0030 | 配置 redistribute connected 后设备应引入直连路由并携带正确 origin | [0030-IP_ROUTE-BGP_ROUTE_ADVERTISE_FUN.md](func/0030-IP_ROUTE-BGP_ROUTE_ADVERTISE_FUN.md) |
| func | 0040 | 配置 redistribute static 后设备应引入静态路由并携带 incomplete origin | [0040-IP_ROUTE-BGP_ROUTE_ADVERTISE_FUN.md](func/0040-IP_ROUTE-BGP_ROUTE_ADVERTISE_FUN.md) |
| func | 0050 | 配置 redistribute 绑定 route-map 后设备应按策略引入路由 | [0050-IP_ROUTE-BGP_ROUTE_ADVERTISE_FUN.md](func/0050-IP_ROUTE-BGP_ROUTE_ADVERTISE_FUN.md) |
| func | 0060 | 配置 aggregate-address summary-only 后设备应生成聚合路由并抑制明细 | [0060-IP_ROUTE-BGP_ROUTE_ADVERTISE_FUN.md](func/0060-IP_ROUTE-BGP_ROUTE_ADVERTISE_FUN.md) |
| func | 0070 | 配置 aggregate-address as-set 后设备应生成聚合路由 | [0070-IP_ROUTE-BGP_ROUTE_ADVERTISE_FUN.md](func/0070-IP_ROUTE-BGP_ROUTE_ADVERTISE_FUN.md) |
| func | 0080 | 删除聚合配置后设备应恢复发布明细路由 | [0080-IP_ROUTE-BGP_ROUTE_ADVERTISE_FUN.md](func/0080-IP_ROUTE-BGP_ROUTE_ADVERTISE_FUN.md) |
| func | 0090 | 配置 neighbor default-originate 后设备应向指定邻居发布默认路由 | [0090-IP_ROUTE-BGP_ROUTE_ADVERTISE_FUN.md](func/0090-IP_ROUTE-BGP_ROUTE_ADVERTISE_FUN.md) |
| func | 0100 | 配置 default-originate 绑定 route-map 后设备应按条件发布默认路由 | [0100-IP_ROUTE-BGP_ROUTE_ADVERTISE_FUN.md](func/0100-IP_ROUTE-BGP_ROUTE_ADVERTISE_FUN.md) |
| traffic | 0010 | 配置 default-originate 后测试仪流量应按默认路由转发成功 | [0010-IP_ROUTE-BGP_ROUTE_ADVERTISE_TRAFFIC.md](traffic/0010-IP_ROUTE-BGP_ROUTE_ADVERTISE_TRAFFIC.md) |
