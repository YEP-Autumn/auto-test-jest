# 07-bgp_reliability BGP 稳定性与故障检测

本目录存放 BGP 稳定性与故障检测 的用例设计文档，测试内容清单见 [BGP_TEST_LIST.md](../BGP_TEST_LIST.md)。

## 设计文档

| 类型 | 序号 | 标题 | 文档 |
| --- | --- | --- | --- |
| cli | 0010 | 配置 no bgp fast-external-failover 后设备应写入运行配置，恢复默认后应无残留 | [0010-IP_ROUTE-BGP_RELIABILITY_CLI.md](cli/0010-IP_ROUTE-BGP_RELIABILITY_CLI.md) |
| cli | 0020 | 执行 clear ip bgp * 后设备应返回成功并清除对应状态 | [0020-IP_ROUTE-BGP_RELIABILITY_CLI.md](cli/0020-IP_ROUTE-BGP_RELIABILITY_CLI.md) |
| cli | 0030 | 执行 clear ip bgp A.B.C.D 后设备应返回成功并清除对应状态 | [0030-IP_ROUTE-BGP_RELIABILITY_CLI.md](cli/0030-IP_ROUTE-BGP_RELIABILITY_CLI.md) |
| cli | 0040 | 执行 clear ip bgp dampening 后设备应返回成功并清除对应状态 | [0040-IP_ROUTE-BGP_RELIABILITY_CLI.md](cli/0040-IP_ROUTE-BGP_RELIABILITY_CLI.md) |
| cli | 0050 | 执行 clear ip bgp flap-statistics 后设备应返回成功并清除对应状态 | [0050-IP_ROUTE-BGP_RELIABILITY_CLI.md](cli/0050-IP_ROUTE-BGP_RELIABILITY_CLI.md) |
| cli | 0060 | 执行 clear ip bgp ASN 后设备应返回成功并清除对应状态 | [0060-IP_ROUTE-BGP_RELIABILITY_CLI.md](cli/0060-IP_ROUTE-BGP_RELIABILITY_CLI.md) |
| cli | 0070 | 执行 clear ip bgp WORD 后设备应返回成功并清除对应状态 | [0070-IP_ROUTE-BGP_RELIABILITY_CLI.md](cli/0070-IP_ROUTE-BGP_RELIABILITY_CLI.md) |
| cli | 0080 | 执行 clear ip bgp external 后设备应返回成功并清除对应状态 | [0080-IP_ROUTE-BGP_RELIABILITY_CLI.md](cli/0080-IP_ROUTE-BGP_RELIABILITY_CLI.md) |
| cli | 0090 | 执行 clear ip bgp peer-group 后设备应返回成功并清除对应状态 | [0090-IP_ROUTE-BGP_RELIABILITY_CLI.md](cli/0090-IP_ROUTE-BGP_RELIABILITY_CLI.md) |
| cli | 0100 | 执行 clear ip bgp vrf 后设备应返回成功并清除对应状态 | [0100-IP_ROUTE-BGP_RELIABILITY_CLI.md](cli/0100-IP_ROUTE-BGP_RELIABILITY_CLI.md) |
| cli | 0110 | 配置 debug bgp 后设备应开启对应调试项，关闭后应清除调试状态 | [0110-IP_ROUTE-BGP_RELIABILITY_CLI.md](cli/0110-IP_ROUTE-BGP_RELIABILITY_CLI.md) |
| cli | 0120 | 配置 neighbor capability orf prefix-list 后设备应写入运行配置，删除后应无残留 | [0120-IP_ROUTE-BGP_RELIABILITY_CLI.md](cli/0120-IP_ROUTE-BGP_RELIABILITY_CLI.md) |
| cli | 0130 | 配置 no neighbor capability route-refresh 后设备应写入运行配置，恢复默认后应无残留 | [0130-IP_ROUTE-BGP_RELIABILITY_CLI.md](cli/0130-IP_ROUTE-BGP_RELIABILITY_CLI.md) |
| cli | 0140 | 配置 neighbor soft-reconfiguration inbound 后设备应写入运行配置，删除后应无残留 | [0140-IP_ROUTE-BGP_RELIABILITY_CLI.md](cli/0140-IP_ROUTE-BGP_RELIABILITY_CLI.md) |
| cli | 0150 | 配置 neighbor timers 后设备应写入运行配置，删除后应无残留 | [0150-IP_ROUTE-BGP_RELIABILITY_CLI.md](cli/0150-IP_ROUTE-BGP_RELIABILITY_CLI.md) |
| cli | 0160 | 配置 neighbor fall-over bfd 后设备应写入运行配置，删除后应无残留 | [0160-IP_ROUTE-BGP_RELIABILITY_CLI.md](cli/0160-IP_ROUTE-BGP_RELIABILITY_CLI.md) |
| cli | 0170 | 配置 timers 后设备应写入运行配置，删除后应无残留 | [0170-IP_ROUTE-BGP_RELIABILITY_CLI.md](cli/0170-IP_ROUTE-BGP_RELIABILITY_CLI.md) |
| cli | 0180 | 配置 neighbor bfd interval 后设备应写入运行配置，删除后应无残留 | [0180-IP_ROUTE-BGP_RELIABILITY_CLI.md](cli/0180-IP_ROUTE-BGP_RELIABILITY_CLI.md) |
| cli | 0190 | 执行 clear ip bgp view 后设备应返回成功并重置指定视图邻居 | [0190-IP_ROUTE-BGP_RELIABILITY_CLI.md](cli/0190-IP_ROUTE-BGP_RELIABILITY_CLI.md) |
| neg | 0010 | 配置 neighbor timers 的 KEEPALIVE 为 0 或 65536 时设备应拒绝 | [0010-IP_ROUTE-BGP_RELIABILITY_NEG.md](neg/0010-IP_ROUTE-BGP_RELIABILITY_NEG.md) |
| neg | 0020 | 配置 neighbor timers 的 HOLDTIME 为 2、65536 或小于 KEEPALIVE 时设备应拒绝 | [0020-IP_ROUTE-BGP_RELIABILITY_NEG.md](neg/0020-IP_ROUTE-BGP_RELIABILITY_NEG.md) |
| neg | 0030 | 配置 timers bgp 的 KEEPALIVE 为 -1 或 65536 时设备应拒绝 | [0030-IP_ROUTE-BGP_RELIABILITY_NEG.md](neg/0030-IP_ROUTE-BGP_RELIABILITY_NEG.md) |
| neg | 0040 | 配置 timers bgp 的 HOLDTIME 为 2、65536 或小于 KEEPALIVE 时设备应拒绝 | [0040-IP_ROUTE-BGP_RELIABILITY_NEG.md](neg/0040-IP_ROUTE-BGP_RELIABILITY_NEG.md) |
| neg | 0050 | 配置 neighbor bfd interval mintx 为 2 或 1001 时设备应拒绝 | [0050-IP_ROUTE-BGP_RELIABILITY_NEG.md](neg/0050-IP_ROUTE-BGP_RELIABILITY_NEG.md) |
| neg | 0060 | 配置 neighbor bfd interval minrx 为 2 或 1001 时设备应拒绝 | [0060-IP_ROUTE-BGP_RELIABILITY_NEG.md](neg/0060-IP_ROUTE-BGP_RELIABILITY_NEG.md) |
| neg | 0070 | 配置 neighbor bfd interval multiplier 为 1 或 16 时设备应拒绝 | [0070-IP_ROUTE-BGP_RELIABILITY_NEG.md](neg/0070-IP_ROUTE-BGP_RELIABILITY_NEG.md) |
| neg | 0080 | 执行 clear ip bgp ASN 且 ASN 为 0 或 65536 时设备应拒绝 | [0080-IP_ROUTE-BGP_RELIABILITY_NEG.md](neg/0080-IP_ROUTE-BGP_RELIABILITY_NEG.md) |
| neg | 0090 | 执行 clear ip bgp WORD 且点分 ASN 任一段为 0 或 65536 时设备应拒绝 | [0090-IP_ROUTE-BGP_RELIABILITY_NEG.md](neg/0090-IP_ROUTE-BGP_RELIABILITY_NEG.md) |
| neg | 0100 | 删除 neighbor bfd interval 时带 mintx/minrx/multiplier 参数设备应拒绝，不带参数形式设备应成功 | [0100-IP_ROUTE-BGP_RELIABILITY_NEG.md](neg/0100-IP_ROUTE-BGP_RELIABILITY_NEG.md) |
| neg | 0110 | 执行 clear ip bgp vrf 旧语法设备应拒绝，执行 clear ip bgp * vrf NAME 形式设备应成功 | [0110-IP_ROUTE-BGP_RELIABILITY_NEG.md](neg/0110-IP_ROUTE-BGP_RELIABILITY_NEG.md) |
| func | 0010 | 修改入向前缀列表并执行软刷新后设备应按新策略增删路由且会话保持 Established | [0010-IP_ROUTE-BGP_RELIABILITY_FUN.md](func/0010-IP_ROUTE-BGP_RELIABILITY_FUN.md) |
| func | 0020 | 配置 route-refresh 能力并执行出向软刷新后设备应使策略修改生效 | [0020-IP_ROUTE-BGP_RELIABILITY_FUN.md](func/0020-IP_ROUTE-BGP_RELIABILITY_FUN.md) |
| func | 0030 | 配置 neighbor timers 后设备应按协商结果运行并在 Hold 超时后断开邻居 | [0030-IP_ROUTE-BGP_RELIABILITY_FUN.md](func/0030-IP_ROUTE-BGP_RELIABILITY_FUN.md) |
| func | 0040 | 配置 neighbor shutdown 与恢复后设备应正确撤销和重建会话及路由 | [0040-IP_ROUTE-BGP_RELIABILITY_FUN.md](func/0040-IP_ROUTE-BGP_RELIABILITY_FUN.md) |
| func | 0050 | 配置 bgp fast-external-failover 后设备应在直连 EBGP 链路故障时立即重置会话 | [0050-IP_ROUTE-BGP_RELIABILITY_FUN.md](func/0050-IP_ROUTE-BGP_RELIABILITY_FUN.md) |
| func | 0060 | 配置 neighbor fall-over bfd 后设备应建立 BFD 会话并在链路故障时断开邻居 | [0060-IP_ROUTE-BGP_RELIABILITY_FUN.md](func/0060-IP_ROUTE-BGP_RELIABILITY_FUN.md) |
| func | 0070 | 配置 neighbor capability orf prefix-list 与 route-refresh 后设备应完成邻居能力协商并保持 Established | [0070-IP_ROUTE-BGP_RELIABILITY_FUN.md](func/0070-IP_ROUTE-BGP_RELIABILITY_FUN.md) |
| traffic | 0010 | 主链路故障后 BFD 触发 BGP 切换至备份路径，测试仪丢包数应不超过 1500 个 | [0010-IP_ROUTE-BGP_RELIABILITY_TRAFFIC.md](traffic/0010-IP_ROUTE-BGP_RELIABILITY_TRAFFIC.md) |
| traffic | 0020 | 执行路由撤销或软刷新后测试仪流量应收敛到新路径并统计丢包 | [0020-IP_ROUTE-BGP_RELIABILITY_TRAFFIC.md](traffic/0020-IP_ROUTE-BGP_RELIABILITY_TRAFFIC.md) |
| traffic | 0030 | BGP 路由连续震荡恢复后测试仪流量应恢复转发且丢包数符合阈值 | [0030-IP_ROUTE-BGP_RELIABILITY_TRAFFIC.md](traffic/0030-IP_ROUTE-BGP_RELIABILITY_TRAFFIC.md) |
| perf | 0010 | 主链路故障后设备应在 1s 内使 BFD 会话 Down 并触发 BGP 邻居退出 Established | [0010-IP_ROUTE-BGP_RELIABILITY_PERF.md](perf/0010-IP_ROUTE-BGP_RELIABILITY_PERF.md) |
| perf | 0020 | 主链路故障后设备应在 500ms 内切换至备份路径 | [0020-IP_ROUTE-BGP_RELIABILITY_PERF.md](perf/0020-IP_ROUTE-BGP_RELIABILITY_PERF.md) |
| perf | 0030 | 大量前缀场景下修改策略并执行软刷新后设备应在 60s 内完成收敛 | [0030-IP_ROUTE-BGP_RELIABILITY_PERF.md](perf/0030-IP_ROUTE-BGP_RELIABILITY_PERF.md) |
