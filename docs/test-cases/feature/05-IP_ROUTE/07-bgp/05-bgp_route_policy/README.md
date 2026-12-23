# 05-bgp_route_policy BGP 路由策略与属性

本目录存放 BGP 路由策略与属性 的用例设计文档，测试内容清单见 [BGP_TEST_LIST.md](../BGP_TEST_LIST.md)。

## 设计文档

| 类型 | 序号 | 标题 | 文档 |
| --- | --- | --- | --- |
| cli | 0010 | 配置 bgp dampening 后设备应写入运行配置，删除后应无残留 | [0010-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md](cli/0010-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md) |
| cli | 0020 | 配置 bgp enforce-first-as 后设备应写入运行配置，删除后应无残留 | [0020-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md](cli/0020-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md) |
| cli | 0030 | 配置 distance 后设备应写入运行配置，删除后应无残留 | [0030-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md](cli/0030-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md) |
| cli | 0040 | 配置 ip as-path access-list 后设备应写入运行配置，删除后应无残留 | [0040-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md](cli/0040-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md) |
| cli | 0050 | 配置 ip community-list 后设备应写入运行配置，删除后应无残留 | [0050-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md](cli/0050-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md) |
| cli | 0060 | 配置 ip community-list expanded 后设备应写入运行配置，删除后应无残留 | [0060-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md](cli/0060-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md) |
| cli | 0070 | 配置 ip community-list standard 后设备应写入运行配置，删除后应无残留 | [0070-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md](cli/0070-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md) |
| cli | 0080 | 配置 neighbor advertisement-interval 后设备应写入运行配置，删除后应无残留 | [0080-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md](cli/0080-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md) |
| cli | 0090 | 配置 neighbor as-origination-interval 后设备应写入运行配置，删除后应无残留 | [0090-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md](cli/0090-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md) |
| cli | 0100 | 配置 neighbor allowas-in 后设备应写入运行配置，删除后应无残留 | [0100-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md](cli/0100-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md) |
| cli | 0110 | 配置 neighbor attribute-unchanged 后设备应写入运行配置，删除后应无残留 | [0110-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md](cli/0110-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md) |
| cli | 0120 | 配置 neighbor distribute-list 后设备应写入运行配置，删除后应无残留 | [0120-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md](cli/0120-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md) |
| cli | 0130 | 配置 neighbor filter-list 后设备应写入运行配置，删除后应无残留 | [0130-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md](cli/0130-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md) |
| cli | 0140 | 配置 neighbor maximum-prefix 后设备应写入运行配置，删除后应无残留 | [0140-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md](cli/0140-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md) |
| cli | 0150 | 配置 neighbor prefix-list 后设备应写入运行配置，删除后应无残留 | [0150-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md](cli/0150-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md) |
| cli | 0160 | 配置 neighbor remove-private-AS 后设备应写入运行配置，删除后应无残留 | [0160-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md](cli/0160-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md) |
| cli | 0170 | 配置 neighbor send-community 后设备应写入运行配置，删除后应无残留 | [0170-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md](cli/0170-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md) |
| cli | 0180 | 配置 neighbor unsuppress-map 后设备应写入运行配置，删除后应无残留 | [0180-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md](cli/0180-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md) |
| cli | 0190 | 执行 show ip bgp community 后设备应返回对应查询回显 | [0190-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md](cli/0190-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md) |
| cli | 0200 | 执行 show ip bgp community-info 后设备应返回对应查询回显 | [0200-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md](cli/0200-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md) |
| cli | 0210 | 执行 show ip bgp community-list 后设备应返回对应查询回显 | [0210-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md](cli/0210-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md) |
| cli | 0220 | 执行 show ip bgp dampening 后设备应返回对应查询回显 | [0220-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md](cli/0220-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md) |
| cli | 0230 | 执行 show ip bgp filter-list 后设备应返回对应查询回显 | [0230-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md](cli/0230-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md) |
| cli | 0240 | 执行 show ip bgp prefix-list 后设备应返回对应查询回显 | [0240-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md](cli/0240-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md) |
| cli | 0250 | 执行 show ip bgp quote-regexp 后设备应返回对应查询回显 | [0250-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md](cli/0250-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md) |
| cli | 0260 | 执行 show ip bgp regexp 后设备应返回对应查询回显 | [0260-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md](cli/0260-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md) |
| cli | 0270 | 配置 neighbor route-map 后设备应写入运行配置，删除后应无残留 | [0270-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md](cli/0270-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md) |
| cli | 0280 | 执行 show ip bgp route-map 后设备应返回匹配 route-map 的路由回显 | [0280-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md](cli/0280-IP_ROUTE-BGP_ROUTE_POLICY_CLI.md) |
| neg | 0010 | 配置 bgp dampening REACHTIME 为 0 或 46 时设备应拒绝 | [0010-IP_ROUTE-BGP_ROUTE_POLICY_NEG.md](neg/0010-IP_ROUTE-BGP_ROUTE_POLICY_NEG.md) |
| neg | 0020 | 配置 bgp dampening REUSE 为 0 或 20001 时设备应拒绝 | [0020-IP_ROUTE-BGP_ROUTE_POLICY_NEG.md](neg/0020-IP_ROUTE-BGP_ROUTE_POLICY_NEG.md) |
| neg | 0030 | 配置 bgp dampening SUPPRESS 为 0 或 20001 时设备应拒绝 | [0030-IP_ROUTE-BGP_ROUTE_POLICY_NEG.md](neg/0030-IP_ROUTE-BGP_ROUTE_POLICY_NEG.md) |
| neg | 0040 | 配置 bgp dampening MAXSUPPRESS 为 0 或 256 时设备应拒绝 | [0040-IP_ROUTE-BGP_ROUTE_POLICY_NEG.md](neg/0040-IP_ROUTE-BGP_ROUTE_POLICY_NEG.md) |
| neg | 0050 | 配置 bgp dampening UNREACHTIME 为 0 或 46 时设备应拒绝 | [0050-IP_ROUTE-BGP_ROUTE_POLICY_NEG.md](neg/0050-IP_ROUTE-BGP_ROUTE_POLICY_NEG.md) |
| neg | 0060 | 配置 distance 管理距离为 0 或 256 时设备应拒绝 | [0060-IP_ROUTE-BGP_ROUTE_POLICY_NEG.md](neg/0060-IP_ROUTE-BGP_ROUTE_POLICY_NEG.md) |
| neg | 0070 | 配置 distance 掩码长度为 33 时设备应拒绝 | [0070-IP_ROUTE-BGP_ROUTE_POLICY_NEG.md](neg/0070-IP_ROUTE-BGP_ROUTE_POLICY_NEG.md) |
| neg | 0080 | 配置 neighbor advertisement-interval 为 -1 或 601 时设备应拒绝 | [0080-IP_ROUTE-BGP_ROUTE_POLICY_NEG.md](neg/0080-IP_ROUTE-BGP_ROUTE_POLICY_NEG.md) |
| neg | 0090 | 配置 neighbor as-origination-interval 为 -1 或 601 时设备应拒绝 | [0090-IP_ROUTE-BGP_ROUTE_POLICY_NEG.md](neg/0090-IP_ROUTE-BGP_ROUTE_POLICY_NEG.md) |
| neg | 0100 | 配置 neighbor allowas-in 次数为 0 或 11 时设备应拒绝 | [0100-IP_ROUTE-BGP_ROUTE_POLICY_NEG.md](neg/0100-IP_ROUTE-BGP_ROUTE_POLICY_NEG.md) |
| neg | 0110 | 配置 neighbor maximum-prefix 最大值为 0 或 4294967296 时设备应拒绝 | [0110-IP_ROUTE-BGP_ROUTE_POLICY_NEG.md](neg/0110-IP_ROUTE-BGP_ROUTE_POLICY_NEG.md) |
| neg | 0120 | 配置 neighbor maximum-prefix 阈值为 0 或 101 时设备应拒绝 | [0120-IP_ROUTE-BGP_ROUTE_POLICY_NEG.md](neg/0120-IP_ROUTE-BGP_ROUTE_POLICY_NEG.md) |
| neg | 0130 | 配置 ip community-list 列表编号为 0 或 200 时设备应拒绝 | [0130-IP_ROUTE-BGP_ROUTE_POLICY_NEG.md](neg/0130-IP_ROUTE-BGP_ROUTE_POLICY_NEG.md) |
| neg | 0140 | 配置 ip community-list 的 AA 或 NN 为 65536 时设备应拒绝 | [0140-IP_ROUTE-BGP_ROUTE_POLICY_NEG.md](neg/0140-IP_ROUTE-BGP_ROUTE_POLICY_NEG.md) |
| neg | 0150 | 配置 21 字符的 route-map 名时设备应拒绝且无残留 | [0150-IP_ROUTE-BGP_ROUTE_POLICY_NEG.md](neg/0150-IP_ROUTE-BGP_ROUTE_POLICY_NEG.md) |
| neg | 0160 | 配置 41 字符的 ip access-list 名时设备应拒绝且无残留 | [0160-IP_ROUTE-BGP_ROUTE_POLICY_NEG.md](neg/0160-IP_ROUTE-BGP_ROUTE_POLICY_NEG.md) |
| neg | 0170 | 配置 41 字符的 prefix-list 名时设备应拒绝且无残留 | [0170-IP_ROUTE-BGP_ROUTE_POLICY_NEG.md](neg/0170-IP_ROUTE-BGP_ROUTE_POLICY_NEG.md) |
| neg | 0180 | 配置非法正则表达式时设备应拒绝且无残留 | [0180-IP_ROUTE-BGP_ROUTE_POLICY_NEG.md](neg/0180-IP_ROUTE-BGP_ROUTE_POLICY_NEG.md) |
| func | 0010 | 配置入向前缀列表后设备应仅接收匹配前缀并拒绝未匹配前缀 | [0010-IP_ROUTE-BGP_ROUTE_POLICY_FUN.md](func/0010-IP_ROUTE-BGP_ROUTE_POLICY_FUN.md) |
| func | 0020 | 配置出向前缀列表及 ge/le 范围后设备应仅发布匹配前缀 | [0020-IP_ROUTE-BGP_ROUTE_POLICY_FUN.md](func/0020-IP_ROUTE-BGP_ROUTE_POLICY_FUN.md) |
| func | 0030 | 配置 as-path access-list 与 filter-list 后设备应按正则过滤路由 | [0030-IP_ROUTE-BGP_ROUTE_POLICY_FUN.md](func/0030-IP_ROUTE-BGP_ROUTE_POLICY_FUN.md) |
| func | 0040 | 配置 community-list 与 route-map 后设备应按 community 设置 local-preference | [0040-IP_ROUTE-BGP_ROUTE_POLICY_FUN.md](func/0040-IP_ROUTE-BGP_ROUTE_POLICY_FUN.md) |
| func | 0050 | 配置 route-map 入向与出向 match/set 后设备应使路由属性按策略生效 | [0050-IP_ROUTE-BGP_ROUTE_POLICY_FUN.md](func/0050-IP_ROUTE-BGP_ROUTE_POLICY_FUN.md) |
| func | 0060 | 配置 neighbor distribute-list 入向策略后设备应按 ACL 过滤路由 | [0060-IP_ROUTE-BGP_ROUTE_POLICY_FUN.md](func/0060-IP_ROUTE-BGP_ROUTE_POLICY_FUN.md) |
| func | 0070 | 配置 neighbor maximum-prefix 超限后设备应断开会话并清除路由 | [0070-IP_ROUTE-BGP_ROUTE_POLICY_FUN.md](func/0070-IP_ROUTE-BGP_ROUTE_POLICY_FUN.md) |
| func | 0080 | 配置 neighbor remove-private-AS 后设备应从出向 AS_PATH 移除私有 AS | [0080-IP_ROUTE-BGP_ROUTE_POLICY_FUN.md](func/0080-IP_ROUTE-BGP_ROUTE_POLICY_FUN.md) |
| func | 0090 | 配置 neighbor allowas-in 后设备应接收 AS_PATH 含本地 AS 的路由 | [0090-IP_ROUTE-BGP_ROUTE_POLICY_FUN.md](func/0090-IP_ROUTE-BGP_ROUTE_POLICY_FUN.md) |
| func | 0100 | 配置 neighbor unsuppress-map 后设备应对指定邻居恢复被聚合抑制的明细 | [0100-IP_ROUTE-BGP_ROUTE_POLICY_FUN.md](func/0100-IP_ROUTE-BGP_ROUTE_POLICY_FUN.md) |
| func | 0110 | 配置 bgp dampening 后设备应显示对应抑制参数 | [0110-IP_ROUTE-BGP_ROUTE_POLICY_FUN.md](func/0110-IP_ROUTE-BGP_ROUTE_POLICY_FUN.md) |
| func | 0120 | 配置 neighbor attribute-unchanged med 后设备应保持 MED 属性不被修改 | [0120-IP_ROUTE-BGP_ROUTE_POLICY_FUN.md](func/0120-IP_ROUTE-BGP_ROUTE_POLICY_FUN.md) |
| traffic | 0010 | 配置前缀列表或 route-map 过滤后测试仪流量应仅沿允许前缀转发 | [0010-IP_ROUTE-BGP_ROUTE_POLICY_TRAFFIC.md](traffic/0010-IP_ROUTE-BGP_ROUTE_POLICY_TRAFFIC.md) |
