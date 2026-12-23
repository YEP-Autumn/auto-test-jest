# 06-bgp_route_reflector BGP 路由反射与联盟

本目录存放 BGP 路由反射与联盟 的用例设计文档，测试内容清单见 [BGP_TEST_LIST.md](../BGP_TEST_LIST.md)。

## 设计文档

| 类型 | 序号 | 标题 | 文档 |
| --- | --- | --- | --- |
| cli | 0010 | 配置 no bgp client-to-client reflection 后设备应写入运行配置，恢复默认后应无残留 | [0010-IP_ROUTE-BGP_ROUTE_REFLECTOR_CLI.md](cli/0010-IP_ROUTE-BGP_ROUTE_REFLECTOR_CLI.md) |
| cli | 0020 | 配置 bgp cluster-id 后设备应写入运行配置，删除后应无残留 | [0020-IP_ROUTE-BGP_ROUTE_REFLECTOR_CLI.md](cli/0020-IP_ROUTE-BGP_ROUTE_REFLECTOR_CLI.md) |
| cli | 0030 | 配置 bgp confederation identifier 后设备应写入运行配置，删除后应无残留 | [0030-IP_ROUTE-BGP_ROUTE_REFLECTOR_CLI.md](cli/0030-IP_ROUTE-BGP_ROUTE_REFLECTOR_CLI.md) |
| cli | 0040 | 配置 bgp confederation peers 后设备应写入运行配置，删除后应无残留 | [0040-IP_ROUTE-BGP_ROUTE_REFLECTOR_CLI.md](cli/0040-IP_ROUTE-BGP_ROUTE_REFLECTOR_CLI.md) |
| cli | 0050 | 配置 neighbor route-reflector-client 后设备应写入运行配置，删除后应无残留 | [0050-IP_ROUTE-BGP_ROUTE_REFLECTOR_CLI.md](cli/0050-IP_ROUTE-BGP_ROUTE_REFLECTOR_CLI.md) |
| cli | 0060 | 配置 neighbor route-server-client 后设备应写入运行配置，删除后应无残留 | [0060-IP_ROUTE-BGP_ROUTE_REFLECTOR_CLI.md](cli/0060-IP_ROUTE-BGP_ROUTE_REFLECTOR_CLI.md) |
| neg | 0010 | 配置 bgp confederation identifier 为 0 或 4294967296 时设备应拒绝 | [0010-IP_ROUTE-BGP_ROUTE_REFLECTOR_NEG.md](neg/0010-IP_ROUTE-BGP_ROUTE_REFLECTOR_NEG.md) |
| neg | 0020 | 配置 bgp confederation peers 含 0 或 4294967296 时设备应拒绝 | [0020-IP_ROUTE-BGP_ROUTE_REFLECTOR_NEG.md](neg/0020-IP_ROUTE-BGP_ROUTE_REFLECTOR_NEG.md) |
| neg | 0030 | 配置 bgp cluster-id 数值为 0 或 4294967296 时设备应拒绝 | [0030-IP_ROUTE-BGP_ROUTE_REFLECTOR_NEG.md](neg/0030-IP_ROUTE-BGP_ROUTE_REFLECTOR_NEG.md) |
| neg | 0040 | 配置 21 字符的 peer-group TAG/WORD 时设备应拒绝且无残留 | [0040-IP_ROUTE-BGP_ROUTE_REFLECTOR_NEG.md](neg/0040-IP_ROUTE-BGP_ROUTE_REFLECTOR_NEG.md) |
| func | 0010 | 配置 RR 客户端后设备应反射路由并携带 originator-id 与 cluster-list | [0010-IP_ROUTE-BGP_ROUTE_REFLECTOR_FUN.md](func/0010-IP_ROUTE-BGP_ROUTE_REFLECTOR_FUN.md) |
| func | 0020 | 配置 no bgp client-to-client reflection 后设备应停止客户端间路由反射 | [0020-IP_ROUTE-BGP_ROUTE_REFLECTOR_FUN.md](func/0020-IP_ROUTE-BGP_ROUTE_REFLECTOR_FUN.md) |
| func | 0030 | 配置 BGP 联盟后设备应建立子 AS 邻居并对外仅显示联盟 ID | [0030-IP_ROUTE-BGP_ROUTE_REFLECTOR_FUN.md](func/0030-IP_ROUTE-BGP_ROUTE_REFLECTOR_FUN.md) |
| func | 0040 | 配置 peer-group 后设备应统一应用组级策略并使成员会话正常建立 | [0040-IP_ROUTE-BGP_ROUTE_REFLECTOR_FUN.md](func/0040-IP_ROUTE-BGP_ROUTE_REFLECTOR_FUN.md) |
