# BGP 测试用例清单

> 本清单为 BGP 测试内容与用例规划的唯一索引；用例设计文档按子分类与类型存放于本目录及子目录。

## 子分类

| 子分类 | 说明 |
| --- | --- |
| `01-bgp_multiple_instance` | BGP多实例 |
| `02-bgp_best_path` | BGP 最优路径与状态机 |
| `03-bgp_basic` | BGP 基础邻居与会话 |
| `04-bgp_route_advertise` | BGP 路由发布与聚合 |
| `05-bgp_route_policy` | BGP 路由策略与属性 |
| `06-bgp_route_reflector` | BGP 路由反射与联盟 |
| `07-bgp_reliability` | BGP 稳定性与故障检测 |
| `08-bgp_address_family` | BGP 地址族与多协议 |

## CLI 测试用例

| 子分类 | 序号 | 类别 | 标题 |
| --- | --- | --- | --- |
| 08-bgp_address_family | CLI-001 | cli | 配置 address-family ipv4/ipv6/vpnv4/l2vpn evpn 后设备应进入对应视图，退出后应返回路由视图 |
| 04-bgp_route_advertise | CLI-002 | cli | 配置 aggregate-address 后设备应写入运行配置，删除后应无残留 |
| 02-bgp_best_path | CLI-003 | cli | 配置 bgp always-compare-med 后设备应写入运行配置，删除后应无残留 |
| 02-bgp_best_path | CLI-004 | cli | 配置 bgp bestpath as-path ignore 后设备应写入运行配置，删除后应无残留 |
| 02-bgp_best_path | CLI-005 | cli | 配置 bgp bestpath compare-confed-aspath 后设备应写入运行配置，删除后应无残留 |
| 02-bgp_best_path | CLI-006 | cli | 配置 bgp bestpath compare-routerid 后设备应写入运行配置，删除后应无残留 |
| 02-bgp_best_path | CLI-007 | cli | 配置 bgp bestpath med 后设备应写入运行配置，删除后应无残留 |
| 06-bgp_route_reflector | CLI-008 | cli | 配置 no bgp client-to-client reflection 后设备应写入运行配置，恢复默认后应无残留 |
| 06-bgp_route_reflector | CLI-009 | cli | 配置 bgp cluster-id 后设备应写入运行配置，删除后应无残留 |
| 06-bgp_route_reflector | CLI-010 | cli | 配置 bgp confederation identifier 后设备应写入运行配置，删除后应无残留 |
| 06-bgp_route_reflector | CLI-011 | cli | 配置 bgp confederation peers 后设备应写入运行配置，删除后应无残留 |
| 05-bgp_route_policy | CLI-012 | cli | 配置 bgp dampening 后设备应写入运行配置，删除后应无残留 |
| 03-bgp_basic | CLI-013 | cli | 配置 no bgp default ipv4-unicast 后设备应写入运行配置，恢复默认后应无残留 |
| 02-bgp_best_path | CLI-014 | cli | 配置 bgp default local-preference 后设备应写入运行配置，删除后应无残留 |
| 02-bgp_best_path | CLI-015 | cli | 配置 bgp deterministic-med 后设备应写入运行配置，删除后应无残留 |
| 05-bgp_route_policy | CLI-016 | cli | 配置 bgp enforce-first-as 后设备应写入运行配置，删除后应无残留 |
| 07-bgp_reliability | CLI-017 | cli | 配置 no bgp fast-external-failover 后设备应写入运行配置，恢复默认后应无残留 |
| 03-bgp_basic | CLI-020 | cli | 配置 bgp log-neighbor-changes 后设备应写入运行配置，删除后应无残留 |
| 03-bgp_basic | CLI-021 | cli | 配置 bgp router-id 后设备应写入运行配置，删除后应无残留 |
| 03-bgp_basic | CLI-022 | cli | 配置 bgp scan-time 后设备应写入运行配置，删除后应无残留 |
| 07-bgp_reliability | CLI-023 | cli | 执行 clear ip bgp * 后设备应返回成功并清除对应状态 |
| 07-bgp_reliability | CLI-024 | cli | 执行 clear ip bgp A.B.C.D 后设备应返回成功并清除对应状态 |
| 07-bgp_reliability | CLI-025 | cli | 执行 clear ip bgp dampening 后设备应返回成功并清除对应状态 |
| 07-bgp_reliability | CLI-026 | cli | 执行 clear ip bgp flap-statistics 后设备应返回成功并清除对应状态 |
| 07-bgp_reliability | CLI-027 | cli | 执行 clear ip bgp ASN 后设备应返回成功并清除对应状态 |
| 07-bgp_reliability | CLI-028 | cli | 执行 clear ip bgp WORD 后设备应返回成功并清除对应状态 |
| 07-bgp_reliability | CLI-029 | cli | 执行 clear ip bgp external 后设备应返回成功并清除对应状态 |
| 07-bgp_reliability | CLI-030 | cli | 执行 clear ip bgp peer-group 后设备应返回成功并清除对应状态 |
| 07-bgp_reliability | CLI-031 | cli | 执行 clear ip bgp vrf 后设备应返回成功并清除对应状态 |
| 07-bgp_reliability | CLI-032 | cli | 配置 debug bgp 后设备应开启对应调试项，关闭后应清除调试状态 |
| 05-bgp_route_policy | CLI-033 | cli | 配置 distance 后设备应写入运行配置，删除后应无残留 |
| 08-bgp_address_family | CLI-034 | cli | 在地址族视图执行 exit-address-family 后设备应返回路由视图 |
| 05-bgp_route_policy | CLI-035 | cli | 配置 ip as-path access-list 后设备应写入运行配置，删除后应无残留 |
| 05-bgp_route_policy | CLI-036 | cli | 配置 ip community-list 后设备应写入运行配置，删除后应无残留 |
| 05-bgp_route_policy | CLI-037 | cli | 配置 ip community-list expanded 后设备应写入运行配置，删除后应无残留 |
| 05-bgp_route_policy | CLI-038 | cli | 配置 ip community-list standard 后设备应写入运行配置，删除后应无残留 |
| 08-bgp_address_family | CLI-039 | cli | 配置 neighbor activate 后设备应写入运行配置，删除后应无残留 |
| 05-bgp_route_policy | CLI-040 | cli | 配置 neighbor advertisement-interval 后设备应写入运行配置，删除后应无残留 |
| 05-bgp_route_policy | CLI-041 | cli | 配置 neighbor as-origination-interval 后设备应写入运行配置，删除后应无残留 |
| 05-bgp_route_policy | CLI-042 | cli | 配置 neighbor allowas-in 后设备应写入运行配置，删除后应无残留 |
| 05-bgp_route_policy | CLI-043 | cli | 配置 neighbor attribute-unchanged 后设备应写入运行配置，删除后应无残留 |
| 07-bgp_reliability | CLI-045 | cli | 配置 neighbor capability orf prefix-list 后设备应写入运行配置，删除后应无残留 |
| 07-bgp_reliability | CLI-046 | cli | 配置 no neighbor capability route-refresh 后设备应写入运行配置，恢复默认后应无残留 |
| 04-bgp_route_advertise | CLI-047 | cli | 配置 neighbor default-originate 后设备应写入运行配置，删除后应无残留 |
| 03-bgp_basic | CLI-048 | cli | 配置 neighbor description 后设备应写入运行配置，删除后应无残留 |
| 05-bgp_route_policy | CLI-049 | cli | 配置 neighbor distribute-list 后设备应写入运行配置，删除后应无残留 |
| 03-bgp_basic | CLI-050 | cli | 配置 neighbor ebgp-multihop 后设备应写入运行配置，删除后应无残留 |
| 05-bgp_route_policy | CLI-051 | cli | 配置 neighbor filter-list 后设备应写入运行配置，删除后应无残留 |
| 05-bgp_route_policy | CLI-052 | cli | 配置 neighbor maximum-prefix 后设备应写入运行配置，删除后应无残留 |
| 03-bgp_basic | CLI-053 | cli | 配置 neighbor next-hop-self 后设备应写入运行配置，删除后应无残留 |
| 03-bgp_basic | CLI-054 | cli | 配置 neighbor override-capability 后设备应写入运行配置，删除后应无残留 |
| 03-bgp_basic | CLI-055 | cli | 配置 neighbor passive 后设备应写入运行配置，删除后应无残留 |
| 03-bgp_basic | CLI-056 | cli | 配置 neighbor peer-group (adding a neighbor) 后设备应写入运行配置，删除后应无残留 |
| 03-bgp_basic | CLI-057 | cli | 配置 neighbor peer-group (creating a peer-group) 后设备应写入运行配置，删除后应无残留 |
| 05-bgp_route_policy | CLI-058 | cli | 配置 neighbor prefix-list 后设备应写入运行配置，删除后应无残留 |
| 03-bgp_basic | CLI-059 | cli | 配置 neighbor remote-as 后设备应写入运行配置，删除后应无残留 |
| 05-bgp_route_policy | CLI-060 | cli | 配置 neighbor remove-private-AS 后设备应写入运行配置，删除后应无残留 |
| 06-bgp_route_reflector | CLI-061 | cli | 配置 neighbor route-reflector-client 后设备应写入运行配置，删除后应无残留 |
| 05-bgp_route_policy | CLI-062 | cli | 配置 neighbor send-community 后设备应写入运行配置，删除后应无残留 |
| 03-bgp_basic | CLI-063 | cli | 配置 neighbor shutdown 后设备应写入运行配置，删除后应无残留 |
| 07-bgp_reliability | CLI-064 | cli | 配置 neighbor soft-reconfiguration inbound 后设备应写入运行配置，删除后应无残留 |
| 03-bgp_basic | CLI-065 | cli | 配置 neighbor strict-capability-match 后设备应写入运行配置，删除后应无残留 |
| 07-bgp_reliability | CLI-066 | cli | 配置 neighbor timers 后设备应写入运行配置，删除后应无残留 |
| 05-bgp_route_policy | CLI-067 | cli | 配置 neighbor unsuppress-map 后设备应写入运行配置，删除后应无残留 |
| 03-bgp_basic | CLI-068 | cli | 配置 neighbor update-source 后设备应写入运行配置，删除后应无残留 |
| 02-bgp_best_path | CLI-069 | cli | 配置 neighbor weight 后设备应写入运行配置，删除后应无残留 |
| 07-bgp_reliability | CLI-070 | cli | 配置 neighbor fall-over bfd 后设备应写入运行配置，删除后应无残留 |
| 04-bgp_route_advertise | CLI-071 | cli | 配置 network 后设备应写入运行配置，删除后应无残留 |
| 04-bgp_route_advertise | CLI-072 | cli | 配置 no network synchronization 后设备应写入运行配置，恢复默认后应无残留 |
| 04-bgp_route_advertise | CLI-073 | cli | 配置 synchronization 后设备应写入运行配置，删除后应无残留 |
| 03-bgp_basic | CLI-074 | cli | 配置 router bgp 后设备应创建 BGP 进程，删除后应无残留 |
| 03-bgp_basic | CLI-075 | cli | 执行 show debugging bgp 后设备应返回对应查询回显 |
| 03-bgp_basic | CLI-076 | cli | 执行 show ip bgp 后设备应返回对应查询回显 |
| 03-bgp_basic | CLI-077 | cli | 执行 show ip bgp attribute-info 后设备应返回对应查询回显 |
| 03-bgp_basic | CLI-078 | cli | 执行 show ip bgp cidr-only 后设备应返回对应查询回显 |
| 05-bgp_route_policy | CLI-079 | cli | 执行 show ip bgp community 后设备应返回对应查询回显 |
| 05-bgp_route_policy | CLI-080 | cli | 执行 show ip bgp community-info 后设备应返回对应查询回显 |
| 05-bgp_route_policy | CLI-081 | cli | 执行 show ip bgp community-list 后设备应返回对应查询回显 |
| 05-bgp_route_policy | CLI-082 | cli | 执行 show ip bgp dampening 后设备应返回对应查询回显 |
| 05-bgp_route_policy | CLI-083 | cli | 执行 show ip bgp filter-list 后设备应返回对应查询回显 |
| 03-bgp_basic | CLI-084 | cli | 执行 show ip bgp inconsistent-as 后设备应返回对应查询回显 |
| 03-bgp_basic | CLI-085 | cli | 执行 show ip bgp neighbors 后设备应返回对应查询回显 |
| 03-bgp_basic | CLI-086 | cli | 执行 show ip bgp paths 后设备应返回对应查询回显 |
| 05-bgp_route_policy | CLI-087 | cli | 执行 show ip bgp prefix-list 后设备应返回对应查询回显 |
| 05-bgp_route_policy | CLI-088 | cli | 执行 show ip bgp quote-regexp 后设备应返回对应查询回显 |
| 05-bgp_route_policy | CLI-089 | cli | 执行 show ip bgp regexp 后设备应返回对应查询回显 |
| 03-bgp_basic | CLI-090 | cli | 执行 show ip bgp scan 后设备应返回对应查询回显 |
| 03-bgp_basic | CLI-091 | cli | 执行 show ip bgp summary 后设备应返回对应查询回显 |
| 08-bgp_address_family | CLI-092 | cli | 执行 show ip bgp vpnv4 all 后设备应返回对应查询回显 |
| 08-bgp_address_family | CLI-093 | cli | 执行 show ip bgp vpnv4 rd 后设备应返回对应查询回显 |
| 08-bgp_address_family | CLI-094 | cli | 执行 show ip bgp vpnv4 vrf 后设备应返回对应查询回显 |
| 07-bgp_reliability | CLI-095 | cli | 配置 timers 后设备应写入运行配置，删除后应无残留 |
| 07-bgp_reliability | CLI-096 | cli | 配置 neighbor bfd interval 后设备应写入运行配置，删除后应无残留 |
| 02-bgp_best_path | CLI-097 | cli | 配置 max-paths 后设备应写入运行配置，删除后应无残留 |
| 05-bgp_route_policy | CLI-103 | cli | 配置 neighbor route-map 后设备应写入运行配置，删除后应无残留 |
| 03-bgp_basic | CLI-104 | cli | 配置 neighbor local-as 后设备应写入运行配置，删除后应无残留 |
| 03-bgp_basic | CLI-105 | cli | 配置 neighbor password 后设备应写入运行配置，删除后应无残留 |
| 06-bgp_route_reflector | CLI-106 | cli | 配置 neighbor route-server-client 后设备应写入运行配置，删除后应无残留 |
| 03-bgp_basic | CLI-107 | cli | 配置 neighbor collide-established 后设备应写入运行配置，删除后应无残留 |
| 03-bgp_basic | CLI-108 | cli | 配置 neighbor disallow-infinite-holdtime 后设备应写入运行配置，删除后应无残留 |
| 03-bgp_basic | CLI-109 | cli | 配置 neighbor dont-capability-negotiate 后设备应写入运行配置，删除后应无残留 |
| 03-bgp_basic | CLI-110 | cli | 配置 neighbor enforce-multihop 后设备应写入运行配置，删除后应无残留 |
| 03-bgp_basic | CLI-111 | cli | 配置 neighbor interface 后设备应写入运行配置，删除后应无残留 |
| 03-bgp_basic | CLI-112 | cli | 配置 bgp as-local-count 后设备应写入运行配置，删除后应无残留 |
| 02-bgp_best_path | CLI-113 | cli | 配置 bgp bestpath dont-compare-originator-id 后设备应写入运行配置，删除后应无残留 |
| 02-bgp_best_path | CLI-114 | cli | 配置 bgp bestpath tie-break-on-age 后设备应接受命令，删除后应无残留 |
| 03-bgp_basic | CLI-115 | cli | 执行 show ip bgp peer-group 后设备应返回对等体组信息回显 |
| 05-bgp_route_policy | CLI-116 | cli | 执行 show ip bgp route-map 后设备应返回匹配 route-map 的路由回显 |
| 07-bgp_reliability | CLI-117 | cli | 执行 clear ip bgp view 后设备应返回成功并重置指定视图邻居 |
| 01-bgp_multiple_instance | CLI-118 | cli | 创建 BGP 实例并配置 router-id 后运行配置包含实例 |

## NEG 反向测试用例

| 子分类 | 序号 | 类别 | 标题 |
| --- | --- | --- | --- |
| 03-bgp_basic | NEG-001 | neg | 配置 router bgp 的 AS 号为 0 或 4294967296 时设备应拒绝并保持配置无残留 |
| 03-bgp_basic | NEG-002 | neg | 配置 neighbor remote-as 为 0 或 4294967296 时设备应拒绝并保持配置无残留 |
| 06-bgp_route_reflector | NEG-003 | neg | 配置 bgp confederation identifier 为 0 或 4294967296 时设备应拒绝 |
| 06-bgp_route_reflector | NEG-004 | neg | 配置 bgp confederation peers 含 0 或 4294967296 时设备应拒绝 |
| 06-bgp_route_reflector | NEG-005 | neg | 配置 bgp cluster-id 数值为 0 或 4294967296 时设备应拒绝 |
| 05-bgp_route_policy | NEG-006 | neg | 配置 bgp dampening REACHTIME 为 0 或 46 时设备应拒绝 |
| 05-bgp_route_policy | NEG-007 | neg | 配置 bgp dampening REUSE 为 0 或 20001 时设备应拒绝 |
| 05-bgp_route_policy | NEG-008 | neg | 配置 bgp dampening SUPPRESS 为 0 或 20001 时设备应拒绝 |
| 05-bgp_route_policy | NEG-009 | neg | 配置 bgp dampening MAXSUPPRESS 为 0 或 256 时设备应拒绝 |
| 05-bgp_route_policy | NEG-010 | neg | 配置 bgp dampening UNREACHTIME 为 0 或 46 时设备应拒绝 |
| 02-bgp_best_path | NEG-011 | neg | 配置 bgp default local-preference 为 -1 或 4294967296 时设备应拒绝 |
| 03-bgp_basic | NEG-012 | neg | 配置 bgp scan-time 为 -1 或 61 时设备应拒绝 |
| 05-bgp_route_policy | NEG-014 | neg | 配置 distance 管理距离为 0 或 256 时设备应拒绝 |
| 05-bgp_route_policy | NEG-015 | neg | 配置 distance 掩码长度为 33 时设备应拒绝 |
| 05-bgp_route_policy | NEG-016 | neg | 配置 neighbor advertisement-interval 为 -1 或 601 时设备应拒绝 |
| 05-bgp_route_policy | NEG-017 | neg | 配置 neighbor as-origination-interval 为 -1 或 601 时设备应拒绝 |
| 05-bgp_route_policy | NEG-018 | neg | 配置 neighbor allowas-in 次数为 0 或 11 时设备应拒绝 |
| 03-bgp_basic | NEG-019 | neg | 配置 neighbor ebgp-multihop 跳数为 0 或 256 时设备应拒绝 |
| 05-bgp_route_policy | NEG-020 | neg | 配置 neighbor maximum-prefix 最大值为 0 或 4294967296 时设备应拒绝 |
| 05-bgp_route_policy | NEG-021 | neg | 配置 neighbor maximum-prefix 阈值为 0 或 101 时设备应拒绝 |
| 07-bgp_reliability | NEG-022 | neg | 配置 neighbor timers 的 KEEPALIVE 为 0 或 65536 时设备应拒绝 |
| 07-bgp_reliability | NEG-023 | neg | 配置 neighbor timers 的 HOLDTIME 为 2、65536 或小于 KEEPALIVE 时设备应拒绝 |
| 07-bgp_reliability | NEG-024 | neg | 配置 timers bgp 的 KEEPALIVE 为 -1 或 65536 时设备应拒绝 |
| 07-bgp_reliability | NEG-025 | neg | 配置 timers bgp 的 HOLDTIME 为 2、65536 或小于 KEEPALIVE 时设备应拒绝 |
| 02-bgp_best_path | NEG-026 | neg | 配置 neighbor weight 为 -1 或 65536 时设备应拒绝 |
| 07-bgp_reliability | NEG-027 | neg | 配置 neighbor bfd interval mintx 为 2 或 1001 时设备应拒绝 |
| 07-bgp_reliability | NEG-028 | neg | 配置 neighbor bfd interval minrx 为 2 或 1001 时设备应拒绝 |
| 07-bgp_reliability | NEG-029 | neg | 配置 neighbor bfd interval multiplier 为 1 或 16 时设备应拒绝 |
| 02-bgp_best_path | NEG-030 | neg | 配置 max-paths ebgp/ibgp 为 1 或 65 时设备应拒绝 |
| 07-bgp_reliability | NEG-031 | neg | 执行 clear ip bgp ASN 且 ASN 为 0 或 65536 时设备应拒绝 |
| 07-bgp_reliability | NEG-032 | neg | 执行 clear ip bgp WORD 且点分 ASN 任一段为 0 或 65536 时设备应拒绝 |
| 05-bgp_route_policy | NEG-033 | neg | 配置 ip community-list 列表编号为 0 或 200 时设备应拒绝 |
| 05-bgp_route_policy | NEG-034 | neg | 配置 ip community-list 的 AA 或 NN 为 65536 时设备应拒绝 |
| 08-bgp_address_family | NEG-037 | neg | 配置 16 字符的 VRF 名时设备应拒绝且无残留 |
| 05-bgp_route_policy | NEG-038 | neg | 配置 21 字符的 route-map 名时设备应拒绝且无残留 |
| 06-bgp_route_reflector | NEG-039 | neg | 配置 21 字符的 peer-group TAG/WORD 时设备应拒绝且无残留 |
| 05-bgp_route_policy | NEG-040 | neg | 配置 41 字符的 ip access-list 名时设备应拒绝且无残留 |
| 05-bgp_route_policy | NEG-041 | neg | 配置 41 字符的 prefix-list 名时设备应拒绝且无残留 |
| 03-bgp_basic | NEG-042 | neg | 配置 81 字符的 neighbor description 时设备应拒绝且无残留 |
| 08-bgp_address_family | NEG-043 | neg | 配置 16 字符或格式非法的 RD 字符串时设备应拒绝 |
| 05-bgp_route_policy | NEG-044 | neg | 配置非法正则表达式时设备应拒绝且无残留 |
| 03-bgp_basic | NEG-045 | neg | 配置不存在的接口名作为 update-source 或 neighbor interface 时设备应拒绝 |
| 03-bgp_basic | NEG-046 | neg | 配置非法 IPv4 地址、非法前缀或掩码长度时设备应拒绝且无残留 |
| 03-bgp_basic | NEG-047 | neg | 删除 peer-group 成员时带组名形式设备应拒绝，不带组名形式设备应成功 |
| 07-bgp_reliability | NEG-048 | neg | 删除 neighbor bfd interval 时带 mintx/minrx/multiplier 参数设备应拒绝，不带参数形式设备应成功 |
| 07-bgp_reliability | NEG-049 | neg | 执行 clear ip bgp vrf 旧语法设备应拒绝，执行 clear ip bgp * vrf NAME 形式设备应成功 |
| 03-bgp_basic | NEG-050 | neg | 配置 neighbor remote-as 与本端 AS 不匹配时设备应使会话无法进入 Established 且不学习路由 |
| 01-bgp_multiple_instance | NEG-051 | neg | BGP CLI 变体拒绝 AS 号 0 |
| 01-bgp_multiple_instance | NEG-052 | neg | BGP AS 号超出 32 位范围被拒绝 |

## FUNC 功能测试用例

| 子分类 | 序号 | 类别 | 标题 |
| --- | --- | --- | --- |
| 03-bgp_basic | FUN-001 | func | 配置 EBGP 邻居后设备应进入 Established 并学习对端 network 发布的前缀 |
| 03-bgp_basic | FUN-002 | func | 配置 IBGP 邻居后设备应进入 Established 并按 IBGP 规则传递路由 |
| 03-bgp_basic | FUN-003 | func | 配置 IBGP next-hop-self 后设备应使对端下一跳可达并将路由安装为最优 |
| 03-bgp_basic | FUN-004 | func | 配置 EBGP 多跳与 loopback update-source 后设备应建立邻居并学习路由 |
| 04-bgp_route_advertise | FUN-006 | func | 配置 network 发布前缀后设备应在本地路由撤销时同步撤销该前缀 |
| 04-bgp_route_advertise | FUN-007 | func | 配置 network 绑定 route-map 后设备应仅发布匹配路由 |
| 04-bgp_route_advertise | FUN-008 | func | 配置 redistribute connected 后设备应引入直连路由并携带正确 origin |
| 04-bgp_route_advertise | FUN-009 | func | 配置 redistribute static 后设备应引入静态路由并携带 incomplete origin |
| 04-bgp_route_advertise | FUN-010 | func | 配置 redistribute 绑定 route-map 后设备应按策略引入路由 |
| 04-bgp_route_advertise | FUN-011 | func | 配置 aggregate-address summary-only 后设备应生成聚合路由并抑制明细 |
| 04-bgp_route_advertise | FUN-012 | func | 配置 aggregate-address as-set 后设备应生成聚合路由 |
| 04-bgp_route_advertise | FUN-013 | func | 删除聚合配置后设备应恢复发布明细路由 |
| 04-bgp_route_advertise | FUN-014 | func | 配置 neighbor default-originate 后设备应向指定邻居发布默认路由 |
| 04-bgp_route_advertise | FUN-015 | func | 配置 default-originate 绑定 route-map 后设备应按条件发布默认路由 |
| 02-bgp_best_path | FUN-016 | func | 配置 weight 后设备应优选 weight 更高的 BGP 路径 |
| 02-bgp_best_path | FUN-017 | func | 配置 local-preference 后设备应优选 local-preference 更高的 BGP 路径 |
| 02-bgp_best_path | FUN-018 | func | 配置 AS_PATH prepend 后设备应优选 AS_PATH 更短的路径 |
| 02-bgp_best_path | FUN-019 | func | 配置不同 origin 的路由后设备应按 IGP、EGP、Incomplete 顺序选路 |
| 02-bgp_best_path | FUN-020 | func | 配置 MED 与 always-compare-med 后设备应按 MED 规则选择最优路径 |
| 02-bgp_best_path | FUN-021 | func | 配置 bgp bestpath med missing-as-worst 后设备应将缺失 MED 视为最差选路 |
| 02-bgp_best_path | FUN-022 | func | 同前缀存在 EBGP 与 IBGP 路径时设备应优选 EBGP 路径 |
| 02-bgp_best_path | FUN-023 | func | 配置 router-id 与 compare-routerid 后设备应按 router-id 规则选路 |
| 05-bgp_route_policy | FUN-024 | func | 配置入向前缀列表后设备应仅接收匹配前缀并拒绝未匹配前缀 |
| 05-bgp_route_policy | FUN-025 | func | 配置出向前缀列表及 ge/le 范围后设备应仅发布匹配前缀 |
| 05-bgp_route_policy | FUN-026 | func | 配置 as-path access-list 与 filter-list 后设备应按正则过滤路由 |
| 05-bgp_route_policy | FUN-027 | func | 配置 community-list 与 route-map 后设备应按 community 设置 local-preference |
| 05-bgp_route_policy | FUN-028 | func | 配置 route-map 入向与出向 match/set 后设备应使路由属性按策略生效 |
| 05-bgp_route_policy | FUN-029 | func | 配置 neighbor distribute-list 入向策略后设备应按 ACL 过滤路由 |
| 05-bgp_route_policy | FUN-030 | func | 配置 neighbor maximum-prefix 超限后设备应断开会话并清除路由 |
| 05-bgp_route_policy | FUN-031 | func | 配置 neighbor remove-private-AS 后设备应从出向 AS_PATH 移除私有 AS |
| 05-bgp_route_policy | FUN-032 | func | 配置 neighbor allowas-in 后设备应接收 AS_PATH 含本地 AS 的路由 |
| 05-bgp_route_policy | FUN-033 | func | 配置 neighbor unsuppress-map 后设备应对指定邻居恢复被聚合抑制的明细 |
| 06-bgp_route_reflector | FUN-034 | func | 配置 RR 客户端后设备应反射路由并携带 originator-id 与 cluster-list |
| 06-bgp_route_reflector | FUN-035 | func | 配置 no bgp client-to-client reflection 后设备应停止客户端间路由反射 |
| 06-bgp_route_reflector | FUN-036 | func | 配置 BGP 联盟后设备应建立子 AS 邻居并对外仅显示联盟 ID |
| 06-bgp_route_reflector | FUN-037 | func | 配置 peer-group 后设备应统一应用组级策略并使成员会话正常建立 |
| 07-bgp_reliability | FUN-038 | func | 修改入向前缀列表并执行软刷新后设备应按新策略增删路由且会话保持 Established |
| 07-bgp_reliability | FUN-039 | func | 配置 route-refresh 能力并执行出向软刷新后设备应使策略修改生效 |
| 07-bgp_reliability | FUN-040 | func | 配置 neighbor timers 后设备应按协商结果运行并在 Hold 超时后断开邻居 |
| 07-bgp_reliability | FUN-041 | func | 配置 neighbor shutdown 与恢复后设备应正确撤销和重建会话及路由 |
| 07-bgp_reliability | FUN-042 | func | 配置 bgp fast-external-failover 后设备应在直连 EBGP 链路故障时立即重置会话 |
| 07-bgp_reliability | FUN-043 | func | 配置 neighbor fall-over bfd 后设备应建立 BFD 会话并在链路故障时断开邻居 |
| 05-bgp_route_policy | FUN-045 | func | 配置 bgp dampening 后设备应显示对应抑制参数 |
| 02-bgp_best_path | FUN-046 | func | 配置 max-paths 后设备应形成 ECMP 多路径并安装多个下一跳 |
| 01-bgp_multiple_instance | FUN-047 | func | 配置多实例 view 与 VRF 后设备应隔离各实例 BGP 路由和状态 |
| 08-bgp_address_family | FUN-048 | func | 配置 IPv4、IPv6、VPNv4、EVPN 地址族后设备应接受配置并正确发布和学习 IPv4/IPv6 路由 |
| 05-bgp_route_policy | FUN-049 | func | 配置 neighbor attribute-unchanged med 后设备应保持 MED 属性不被修改 |
| 07-bgp_reliability | FUN-050 | func | 配置 neighbor capability orf prefix-list 与 route-refresh 后设备应完成邻居能力协商并保持 Established |
| 01-bgp_multiple_instance | FUN-051 | func | BGP 多实例基础场景矩阵（不同 AS / 相同 AS / EBGP） |
| 01-bgp_multiple_instance | FUN-052 | func | 测试BGP多实例和同一设备建立连接 |
| 01-bgp_multiple_instance | FUN-053 | func | 测试BGP多实例状态相互独立 |
| 01-bgp_multiple_instance | FUN-054 | func | 测试BGP多实例 Network 通告路由 只在自身实例中生效 |
| 01-bgp_multiple_instance | FUN-055 | func | 测试BGP多实例 接收的路由只出现在自身的BGP表中 |
| 01-bgp_multiple_instance | FUN-056 | func | 测试BGP多实例路由引入功能只在自身实例生效 |
| 01-bgp_multiple_instance | FUN-057 | func | 测试BGP多实例配置router-id |
| 01-bgp_multiple_instance | FUN-058 | func | 测试BGP多实例路由同步到主路由表 |
| 01-bgp_multiple_instance | FUN-059 | func | 测试BGP多实例配置邻居route-map功能 |
| 01-bgp_multiple_instance | FUN-060 | func | 测试BGP多实例Local-Preference功能 |
| 01-bgp_multiple_instance | FUN-061 | func | 测试BGP多实例Next-hop功能 |
| 01-bgp_multiple_instance | FUN-062 | func | 测试BGP多实例配置邻居default-originate功能 |
| 01-bgp_multiple_instance | FUN-063 | func | 测试BGP多实例绑定VRF |
| 01-bgp_multiple_instance | FUN-064 | func | 测试BGP多实例IPv4 Unicast邻居会话状态隔离 |
| 01-bgp_multiple_instance | FUN-065 | func | 测试BGP多实例IPv6 Unicast邻居会话状态隔离 |
| 01-bgp_multiple_instance | FUN-066 | func | 测试BGP多实例VPNv4地址族 |
| 01-bgp_multiple_instance | FUN-067 | func | 测试bgp多实例 ebgp underlay 叠加 ibgp evpn路由 |
| 01-bgp_multiple_instance | FUN-068 | func | 测试BGP多实例配置BFD检测 |
| 01-bgp_multiple_instance | FUN-069 | func | 测试BGP多实例配置 VXLAN L3 EVPN |
| 01-bgp_multiple_instance | FUN-070 | func | 测试BGP多实例配置 ipv4 地址族路由重分布 |
| 01-bgp_multiple_instance | FUN-071 | func | 测试BGP多实例配置 ipv6 地址族路由重分布 |
| 02-bgp_best_path | FUN-072 | func | BGP 同一前缀两条路径时优选 local-preference 更高的路径 |

## TRAFFIC 流量测试用例

| 子分类 | 序号 | 类别 | 标题 |
| --- | --- | --- | --- |
| 03-bgp_basic | TRA-001 | traffic | 配置 EBGP 邻居并学习前缀后测试仪流量应经 BGP 路径转发成功 |
| 03-bgp_basic | TRA-002 | traffic | 配置 IBGP next-hop-self 后测试仪流量应经 BGP 路径到达对端 |
| 05-bgp_route_policy | TRA-003 | traffic | 配置前缀列表或 route-map 过滤后测试仪流量应仅沿允许前缀转发 |
| 04-bgp_route_advertise | TRA-004 | traffic | 配置 default-originate 后测试仪流量应按默认路由转发成功 |
| 02-bgp_best_path | TRA-005 | traffic | 配置 max-paths 后测试仪流量应在多条等价路径间分担 |
| 02-bgp_best_path | TRA-006 | traffic | ECMP 单路径故障后测试仪流量应切换到其余等价路径并保持转发 |
| 07-bgp_reliability | TRA-007 | traffic | 主链路故障后 BFD 触发 BGP 切换至备份路径，测试仪丢包数应不超过 1500 个 |
| 03-bgp_basic | TRA-008 | traffic | BGP 邻居故障后测试仪流量应经备份邻居转发且丢包数不超过 500 个 |
| 07-bgp_reliability | TRA-009 | traffic | 执行路由撤销或软刷新后测试仪流量应收敛到新路径并统计丢包 |
| 01-bgp_multiple_instance | TRA-010 | traffic | 配置多实例或 VRF 后不同实例测试仪流量应隔离转发不串通 |
| 08-bgp_address_family | TRA-011 | traffic | 配置 EVPN/VXLAN 后 BGP 路由应引导测试仪流量完成转发 |
| 07-bgp_reliability | TRA-012 | traffic | BGP 路由连续震荡恢复后测试仪流量应恢复转发且丢包数符合阈值 |
| 01-bgp_multiple_instance | TRA-013 | traffic | 测试BGP多实例配置 VXLAN L2 EVPN |
| 01-bgp_multiple_instance | TRA-014 | traffic | BGP 邻居故障后路由重建并经备用链路转发到 C |
| 01-bgp_multiple_instance | TRA-015 | traffic | BGP 三角形拓扑形成 ECMP 且中间节点故障后仍可转发 |

## PERF 性能测试用例

| 子分类 | 序号 | 类别 | 标题 |
| --- | --- | --- | --- |
| 02-bgp_best_path | PERF-001 | perf | 配置 BGP 前缀后设备应在 10s 内将前缀选为最优路径 |
| 07-bgp_reliability | PERF-002 | perf | 主链路故障后设备应在 1s 内使 BFD 会话 Down 并触发 BGP 邻居退出 Established |
| 07-bgp_reliability | PERF-003 | perf | 主链路故障后设备应在 500ms 内切换至备份路径 |
| 07-bgp_reliability | PERF-004 | perf | 大量前缀场景下修改策略并执行软刷新后设备应在 60s 内完成收敛 |
| 03-bgp_basic | PERF-005 | perf | 批量建立 BGP 邻居并学习 1000 条前缀时设备应在 60s 内完成收敛 |
| 02-bgp_best_path | PERF-006 | perf | BGP 前缀从配置完成到进入最优路径的收敛时间小于 10s |
