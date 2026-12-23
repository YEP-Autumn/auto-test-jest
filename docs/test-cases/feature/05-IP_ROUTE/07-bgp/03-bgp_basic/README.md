# 03-bgp_basic BGP 基础邻居与会话

本目录存放 BGP 基础邻居与会话 的用例设计文档，测试内容清单见 [BGP_TEST_LIST.md](../BGP_TEST_LIST.md)。

## 设计文档

| 类型 | 序号 | 标题 | 文档 |
| --- | --- | --- | --- |
| cli | 0010 | 配置 no bgp default ipv4-unicast 后设备应写入运行配置，恢复默认后应无残留 | [0010-IP_ROUTE-BGP_BASIC_CLI.md](cli/0010-IP_ROUTE-BGP_BASIC_CLI.md) |
| cli | 0020 | 配置 bgp log-neighbor-changes 后设备应写入运行配置，删除后应无残留 | [0020-IP_ROUTE-BGP_BASIC_CLI.md](cli/0020-IP_ROUTE-BGP_BASIC_CLI.md) |
| cli | 0030 | 配置 bgp router-id 后设备应写入运行配置，删除后应无残留 | [0030-IP_ROUTE-BGP_BASIC_CLI.md](cli/0030-IP_ROUTE-BGP_BASIC_CLI.md) |
| cli | 0040 | 配置 bgp scan-time 后设备应写入运行配置，删除后应无残留 | [0040-IP_ROUTE-BGP_BASIC_CLI.md](cli/0040-IP_ROUTE-BGP_BASIC_CLI.md) |
| cli | 0050 | 配置 neighbor description 后设备应写入运行配置，删除后应无残留 | [0050-IP_ROUTE-BGP_BASIC_CLI.md](cli/0050-IP_ROUTE-BGP_BASIC_CLI.md) |
| cli | 0060 | 配置 neighbor ebgp-multihop 后设备应写入运行配置，删除后应无残留 | [0060-IP_ROUTE-BGP_BASIC_CLI.md](cli/0060-IP_ROUTE-BGP_BASIC_CLI.md) |
| cli | 0070 | 配置 neighbor next-hop-self 后设备应写入运行配置，删除后应无残留 | [0070-IP_ROUTE-BGP_BASIC_CLI.md](cli/0070-IP_ROUTE-BGP_BASIC_CLI.md) |
| cli | 0080 | 配置 neighbor override-capability 后设备应写入运行配置，删除后应无残留 | [0080-IP_ROUTE-BGP_BASIC_CLI.md](cli/0080-IP_ROUTE-BGP_BASIC_CLI.md) |
| cli | 0090 | 配置 neighbor passive 后设备应写入运行配置，删除后应无残留 | [0090-IP_ROUTE-BGP_BASIC_CLI.md](cli/0090-IP_ROUTE-BGP_BASIC_CLI.md) |
| cli | 0100 | 配置 neighbor peer-group (adding a neighbor) 后设备应写入运行配置，删除后应无残留 | [0100-IP_ROUTE-BGP_BASIC_CLI.md](cli/0100-IP_ROUTE-BGP_BASIC_CLI.md) |
| cli | 0110 | 配置 neighbor peer-group (creating a peer-group) 后设备应写入运行配置，删除后应无残留 | [0110-IP_ROUTE-BGP_BASIC_CLI.md](cli/0110-IP_ROUTE-BGP_BASIC_CLI.md) |
| cli | 0120 | 配置 neighbor remote-as 后设备应写入运行配置，删除后应无残留 | [0120-IP_ROUTE-BGP_BASIC_CLI.md](cli/0120-IP_ROUTE-BGP_BASIC_CLI.md) |
| cli | 0130 | 配置 neighbor shutdown 后设备应写入运行配置，删除后应无残留 | [0130-IP_ROUTE-BGP_BASIC_CLI.md](cli/0130-IP_ROUTE-BGP_BASIC_CLI.md) |
| cli | 0140 | 配置 neighbor strict-capability-match 后设备应写入运行配置，删除后应无残留 | [0140-IP_ROUTE-BGP_BASIC_CLI.md](cli/0140-IP_ROUTE-BGP_BASIC_CLI.md) |
| cli | 0150 | 配置 neighbor update-source 后设备应写入运行配置，删除后应无残留 | [0150-IP_ROUTE-BGP_BASIC_CLI.md](cli/0150-IP_ROUTE-BGP_BASIC_CLI.md) |
| cli | 0160 | 配置 router bgp 后设备应创建 BGP 进程，删除后应无残留 | [0160-IP_ROUTE-BGP_BASIC_CLI.md](cli/0160-IP_ROUTE-BGP_BASIC_CLI.md) |
| cli | 0170 | 执行 show debugging bgp 后设备应返回对应查询回显 | [0170-IP_ROUTE-BGP_BASIC_CLI.md](cli/0170-IP_ROUTE-BGP_BASIC_CLI.md) |
| cli | 0180 | 执行 show ip bgp 后设备应返回对应查询回显 | [0180-IP_ROUTE-BGP_BASIC_CLI.md](cli/0180-IP_ROUTE-BGP_BASIC_CLI.md) |
| cli | 0190 | 执行 show ip bgp attribute-info 后设备应返回对应查询回显 | [0190-IP_ROUTE-BGP_BASIC_CLI.md](cli/0190-IP_ROUTE-BGP_BASIC_CLI.md) |
| cli | 0200 | 执行 show ip bgp cidr-only 后设备应返回对应查询回显 | [0200-IP_ROUTE-BGP_BASIC_CLI.md](cli/0200-IP_ROUTE-BGP_BASIC_CLI.md) |
| cli | 0210 | 执行 show ip bgp inconsistent-as 后设备应返回对应查询回显 | [0210-IP_ROUTE-BGP_BASIC_CLI.md](cli/0210-IP_ROUTE-BGP_BASIC_CLI.md) |
| cli | 0220 | 执行 show ip bgp neighbors 后设备应返回对应查询回显 | [0220-IP_ROUTE-BGP_BASIC_CLI.md](cli/0220-IP_ROUTE-BGP_BASIC_CLI.md) |
| cli | 0230 | 执行 show ip bgp paths 后设备应返回对应查询回显 | [0230-IP_ROUTE-BGP_BASIC_CLI.md](cli/0230-IP_ROUTE-BGP_BASIC_CLI.md) |
| cli | 0240 | 执行 show ip bgp scan 后设备应返回对应查询回显 | [0240-IP_ROUTE-BGP_BASIC_CLI.md](cli/0240-IP_ROUTE-BGP_BASIC_CLI.md) |
| cli | 0250 | 执行 show ip bgp summary 后设备应返回对应查询回显 | [0250-IP_ROUTE-BGP_BASIC_CLI.md](cli/0250-IP_ROUTE-BGP_BASIC_CLI.md) |
| cli | 0260 | 配置 neighbor local-as 后设备应写入运行配置，删除后应无残留 | [0260-IP_ROUTE-BGP_BASIC_CLI.md](cli/0260-IP_ROUTE-BGP_BASIC_CLI.md) |
| cli | 0270 | 配置 neighbor password 后设备应写入运行配置，删除后应无残留 | [0270-IP_ROUTE-BGP_BASIC_CLI.md](cli/0270-IP_ROUTE-BGP_BASIC_CLI.md) |
| cli | 0280 | 配置 neighbor collide-established 后设备应写入运行配置，删除后应无残留 | [0280-IP_ROUTE-BGP_BASIC_CLI.md](cli/0280-IP_ROUTE-BGP_BASIC_CLI.md) |
| cli | 0290 | 配置 neighbor disallow-infinite-holdtime 后设备应写入运行配置，删除后应无残留 | [0290-IP_ROUTE-BGP_BASIC_CLI.md](cli/0290-IP_ROUTE-BGP_BASIC_CLI.md) |
| cli | 0300 | 配置 neighbor dont-capability-negotiate 后设备应写入运行配置，删除后应无残留 | [0300-IP_ROUTE-BGP_BASIC_CLI.md](cli/0300-IP_ROUTE-BGP_BASIC_CLI.md) |
| cli | 0310 | 配置 neighbor enforce-multihop 后设备应写入运行配置，删除后应无残留 | [0310-IP_ROUTE-BGP_BASIC_CLI.md](cli/0310-IP_ROUTE-BGP_BASIC_CLI.md) |
| cli | 0320 | 配置 neighbor interface 后设备应写入运行配置，删除后应无残留 | [0320-IP_ROUTE-BGP_BASIC_CLI.md](cli/0320-IP_ROUTE-BGP_BASIC_CLI.md) |
| cli | 0330 | 配置 bgp as-local-count 后设备应写入运行配置，删除后应无残留 | [0330-IP_ROUTE-BGP_BASIC_CLI.md](cli/0330-IP_ROUTE-BGP_BASIC_CLI.md) |
| cli | 0340 | 执行 show ip bgp peer-group 后设备应返回对等体组信息回显 | [0340-IP_ROUTE-BGP_BASIC_CLI.md](cli/0340-IP_ROUTE-BGP_BASIC_CLI.md) |
| neg | 0010 | 配置 router bgp 的 AS 号为 0 或 4294967296 时设备应拒绝并保持配置无残留 | [0010-IP_ROUTE-BGP_BASIC_NEG.md](neg/0010-IP_ROUTE-BGP_BASIC_NEG.md) |
| neg | 0020 | 配置 neighbor remote-as 为 0 或 4294967296 时设备应拒绝并保持配置无残留 | [0020-IP_ROUTE-BGP_BASIC_NEG.md](neg/0020-IP_ROUTE-BGP_BASIC_NEG.md) |
| neg | 0030 | 配置 bgp scan-time 为 -1 或 61 时设备应拒绝 | [0030-IP_ROUTE-BGP_BASIC_NEG.md](neg/0030-IP_ROUTE-BGP_BASIC_NEG.md) |
| neg | 0040 | 配置 neighbor ebgp-multihop 跳数为 0 或 256 时设备应拒绝 | [0040-IP_ROUTE-BGP_BASIC_NEG.md](neg/0040-IP_ROUTE-BGP_BASIC_NEG.md) |
| neg | 0050 | 配置 81 字符的 neighbor description 时设备应拒绝且无残留 | [0050-IP_ROUTE-BGP_BASIC_NEG.md](neg/0050-IP_ROUTE-BGP_BASIC_NEG.md) |
| neg | 0060 | 配置不存在的接口名作为 update-source 或 neighbor interface 时设备应拒绝 | [0060-IP_ROUTE-BGP_BASIC_NEG.md](neg/0060-IP_ROUTE-BGP_BASIC_NEG.md) |
| neg | 0070 | 配置非法 IPv4 地址、非法前缀或掩码长度时设备应拒绝且无残留 | [0070-IP_ROUTE-BGP_BASIC_NEG.md](neg/0070-IP_ROUTE-BGP_BASIC_NEG.md) |
| neg | 0080 | 删除 peer-group 成员时带组名形式设备应拒绝，不带组名形式设备应成功 | [0080-IP_ROUTE-BGP_BASIC_NEG.md](neg/0080-IP_ROUTE-BGP_BASIC_NEG.md) |
| neg | 0090 | 配置 neighbor remote-as 与本端 AS 不匹配时设备应使会话无法进入 Established 且不学习路由 | [0090-IP_ROUTE-BGP_BASIC_NEG.md](neg/0090-IP_ROUTE-BGP_BASIC_NEG.md) |
| func | 0010 | 配置 EBGP 邻居后设备应进入 Established 并学习对端 network 发布的前缀 | [0010-IP_ROUTE-BGP_BASIC_FUN.md](func/0010-IP_ROUTE-BGP_BASIC_FUN.md) |
| func | 0020 | 配置 IBGP 邻居后设备应进入 Established 并按 IBGP 规则传递路由 | [0020-IP_ROUTE-BGP_BASIC_FUN.md](func/0020-IP_ROUTE-BGP_BASIC_FUN.md) |
| func | 0030 | 配置 IBGP next-hop-self 后设备应使对端下一跳可达并将路由安装为最优 | [0030-IP_ROUTE-BGP_BASIC_FUN.md](func/0030-IP_ROUTE-BGP_BASIC_FUN.md) |
| func | 0040 | 配置 EBGP 多跳与 loopback update-source 后设备应建立邻居并学习路由 | [0040-IP_ROUTE-BGP_BASIC_FUN.md](func/0040-IP_ROUTE-BGP_BASIC_FUN.md) |
| traffic | 0010 | 配置 EBGP 邻居并学习前缀后测试仪流量应经 BGP 路径转发成功 | [0010-IP_ROUTE-BGP_BASIC_TRAFFIC.md](traffic/0010-IP_ROUTE-BGP_BASIC_TRAFFIC.md) |
| traffic | 0020 | 配置 IBGP next-hop-self 后测试仪流量应经 BGP 路径到达对端 | [0020-IP_ROUTE-BGP_BASIC_TRAFFIC.md](traffic/0020-IP_ROUTE-BGP_BASIC_TRAFFIC.md) |
| traffic | 0030 | BGP 邻居故障后测试仪流量应经备份邻居转发且丢包数不超过 500 个 | [0030-IP_ROUTE-BGP_BASIC_TRAFFIC.md](traffic/0030-IP_ROUTE-BGP_BASIC_TRAFFIC.md) |
| perf | 0010 | 批量建立 BGP 邻居并学习 1000 条前缀时设备应在 60s 内完成收敛 | [0010-IP_ROUTE-BGP_BASIC_PERF.md](perf/0010-IP_ROUTE-BGP_BASIC_PERF.md) |
