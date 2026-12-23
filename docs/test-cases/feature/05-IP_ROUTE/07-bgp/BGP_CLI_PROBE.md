# BGP 命令实测覆盖矩阵

> 实测设备：DUTA `172.16.9.104`（S4648T 3.4.0.4）、DUTB `172.16.9.107`（S4638PB 3.4.0.4）、DUTC `172.16.9.108`（S4624T 3.4.0.4）。
> 命令清单来源：`docs/references/XXX_commands_md/ch6_IP_路由命令.md` 6.7 节，共 102 条。
> 实测方式：通过 Telnet 登录设备，在全局配置、BGP 路由、地址族视图和特权视图逐条下发正/反命令并读取 `show running-config` 与 `show` 回显；功能场景使用双设备或三设备拓扑实测。

## 1. 覆盖统计

- 手册命令总数：102 条
- 实测支持或部分支持：94 条
- 实测不支持：8 条（编号 18、19、44、98、99、100、101、102）
- 语法/行为与手册存在差异：编号 14、31、56、60、61、62、64、67、72、73、96，详见下表与第 3 节

## 2. 命令逐条覆盖表

| 编号 | 命令 | 实测结果 | 实测说明 |
| --- | --- | --- | --- |
| 1 | `address-family` | 支持 | router bgp 视图/地址族视图；实测 ipv4 unicast、ipv4 vrf、ipv6 unicast、vpnv4 unicast 可用；l2vpn evpn 需先全局配置 `evpn`；帮助列出 vpnv6 |
| 2 | `aggregate-address` | 支持 | 配置 `aggregate-address 203.0.112.0/21 summary-only` 成功；功能实测对端仅收到聚合路由，本地明细标记 `s` |
| 3 | `bgp always-compare-med` | 支持 | 配置与删除均成功 |
| 4 | `bgp bestpath as-path ignore` | 支持 | 配置与删除均成功 |
| 5 | `bgp bestpath compare-confed-aspath` | 支持 | 配置与删除均成功 |
| 6 | `bgp bestpath compare-routerid` | 支持 | 配置与删除均成功 |
| 7 | `bgp bestpath med` | 支持 | `confed missing-as-worst`、`missing-as-worst` 形式均成功 |
| 8 | `bgp client-to-client reflection` | 支持（默认开启） | 默认已使能，直接配置返回 `% This value or option is already set`；`no bgp client-to-client reflection` 成功且功能实测客户端间不再反射 |
| 9 | `bgp cluster-id` | 支持 | 配置 `bgp cluster-id 2.2.2.2` 成功；RR 功能实测 C 路由携带 `Cluster list: 2.2.2.2` |
| 10 | `bgp confederation identifier` | 支持 | 配置/删除成功；联盟功能实测成功 |
| 11 | `bgp confederation peers` | 支持 | 配置 `bgp confederation peers 65002 65003` 与删除成功 |
| 12 | `bgp dampening` | 支持 | `bgp dampening 15 750 2000 60` 与 `route-map` 形式均成功；未做路由震荡功能验证 |
| 13 | `bgp default ipv4-unicast` | 支持 | 配置/删除成功 |
| 14 | `bgp default local-preference` | 支持（删除命令修正） | 手册写作 `no default local-preference`；实测删除命令为 `no bgp default local-preference` |
| 15 | `bgp deterministic-med` | 支持 | 配置/删除成功 |
| 16 | `bgp enforce-first-as` | 支持 | 配置/删除成功 |
| 17 | `bgp fast-external-failover` | 支持 | 配置/删除成功 |
| 18 | `bgp graceful-restart` | 不支持 | 实测返回 `% Unrecognized command`/`% Invalid input`；`bgp ?` 无 graceful-restart |
| 19 | `bgp graceful-restart stalepath-time` | 不支持 | 实测返回 `% Unrecognized command`/`% Invalid input` |
| 20 | `bgp log-neighbor-changes` | 支持 | 配置/删除成功 |
| 21 | `bgp router-id` | 支持 | 配置/删除成功 |
| 22 | `bgp scan-time` | 支持 | 配置/删除成功 |
| 23 | `clear ip bgp *` | 支持 | `in/out/soft`、`ipv4`、`vpnv4`、`* vrf NAME in/out/soft` 均成功 |
| 24 | `clear ip bgp A.B.C.D` | 支持 | `in/out/soft`、`ipv4`、`vrf NAME` 形式均成功 |
| 25 | `clear ip bgp dampening` | 支持 | 命令成功；无抑制路由时返回 `% No BGP dampened prefix exists` |
| 26 | `clear ip bgp flap-statistics` | 支持 | 命令成功；无震荡路由时返回 `% No BGP flapped prefix exists` |
| 27 | `clear ip bgp ASN` | 支持 | `clear ip bgp 65002`、`clear ip bgp 65002 soft` 成功 |
| 28 | `clear ip bgp WORD` | 支持（按视图） | 设备帮助显示 `clear ip bgp view WORD`；`clear ip bgp view test1 *` 成功 |
| 29 | `clear ip bgp external` | 支持 | `clear ip bgp external`、`clear ip bgp external soft` 成功 |
| 30 | `clear ip bgp peer-group` | 支持 | `clear ip bgp peer-group WORD ...` 成功；无该组时报 `% BGP: No such peer-group` |
| 31 | `clear ip bgp vrf` | 支持（语法修正） | 手册 `clear ip bgp vrf` 被拒绝；实际为 `clear ip bgp * vrf NAME in/out/soft` 或 `clear ip bgp A.B.C.D vrf NAME soft`，实测成功 |
| 32 | `debug bgp` | 支持 | `all/dampening/events/filters/fsm/keepalives/mpls/updates` 及 `no` 形式均成功 |
| 33 | `distance` | 支持 | `distance 200 203.0.113.0/24` 与删除成功 |
| 34 | `exit-address-family` | 支持 | 在 `address-family ipv4/ipv6/vpnv4` 视图下成功；非地址族视图执行报错 |
| 35 | `ip as-path access-list` | 支持 | `ip as-path access-list ASPATH1 permit ^65002$` 与删除成功；功能实测 filter-list 生效 |
| 36 | `ip community-list` | 支持 | `ip community-list 10 permit 65002:100` 与删除成功 |
| 37 | `ip community-list expanded` | 支持 | `ip community-list expanded CLIST permit ^65002:` 与删除成功 |
| 38 | `ip community-list standard` | 支持 | `ip community-list standard CLIST2 permit 65002:100` 与删除成功 |
| 39 | `neighbor activate` | 支持 | 地址族视图下 `neighbor 10.0.12.2 activate` 与删除成功 |
| 40 | `neighbor advertisement-interval` | 支持 | `advertisement-interval 30` 与删除成功 |
| 41 | `neighbor as-origination-interval` | 支持 | `as-origination-interval 30` 与删除成功 |
| 42 | `neighbor allowas-in` | 支持 | `allowas-in 1` 与删除成功 |
| 43 | `neighbor attribute-unchanged` | 支持 | `attribute-unchanged as-path next-hop med` 与删除成功 |
| 44 | `neighbor capability graceful-restart` | 不支持 | `neighbor 10.0.12.2 capability ?` 仅列出 `dynamic/orf/route-refresh`，无 graceful-restart；实测命令被拒绝 |
| 45 | `neighbor capability orf prefix-list` | 支持 | `capability orf prefix-list both` 与删除成功 |
| 46 | `neighbor capability route-refresh` | 支持 | `capability route-refresh` 与删除成功 |
| 47 | `neighbor default-originate` | 支持 | `default-originate` 与 `default-originate route-map RM1` 成功；功能实测对端学习到 0.0.0.0/0 |
| 48 | `neighbor description` | 支持 | `description test-neighbor` 与删除成功 |
| 49 | `neighbor distribute-list` | 支持 | `distribute-list ACL1 in` 与删除成功；功能验证需使用合法 ACL 规则（`permit any any any` 可创建 ACL） |
| 50 | `neighbor ebgp-multihop` | 支持 | `ebgp-multihop 2` 与删除成功 |
| 51 | `neighbor filter-list` | 支持 | `filter-list ASPATH1 in` 与删除成功；功能实测拒绝/放行生效 |
| 52 | `neighbor maximum-prefix` | 支持 | `maximum-prefix 100` 与删除成功；功能实测超限后会话 Idle、发送 Notification、路由清除 |
| 53 | `neighbor next-hop-self` | 支持 | `next-hop-self` 与删除成功；功能实测 IBGP 下一跳由不可达变为 10.0.23.1 并安装路由 |
| 54 | `neighbor override-capability` | 支持 | `override-capability` 与删除成功 |
| 55 | `neighbor passive` | 支持 | `passive` 与删除成功 |
| 56 | `neighbor peer-group (adding a neighbor)` | 支持（删除语法） | 创建组后 `neighbor 10.0.12.2 peer-group PG1` 成功；删除成员命令为 `no neighbor 10.0.12.2 peer-group`，带组名的删除形式被拒绝 |
| 57 | `neighbor peer-group (creating a peer-group)` | 支持 | `neighbor PG1 peer-group` 与删除成功 |
| 58 | `neighbor prefix-list` | 支持 | `prefix-list PL1 in` 与删除成功；功能实测精确前缀过滤生效 |
| 59 | `neighbor remote-as` | 支持 | `remote-as` 配置/删除成功 |
| 60 | `neighbor remove-private-AS` | 支持（需激活地址族） | eBGP 邻居激活 ipv4 unicast 后配置与删除成功；未激活时报 `% Activate the neighbor for the address family first` |
| 61 | `neighbor route-reflector-client` | 支持（仅 iBGP） | iBGP 邻居激活地址族后配置与删除成功；eBGP 邻居报 `% Invalid command. Not an internal neighbor`；功能实测反射成功 |
| 62 | `neighbor send-community` | 支持（需激活地址族） | `both/standard/extended` 与删除成功；功能实测 community 随 UPDATE 传递 |
| 63 | `neighbor shutdown` | 支持 | `shutdown` 与删除成功 |
| 64 | `neighbor soft-reconfiguration inbound` | 支持（需激活地址族） | 激活地址族后配置与删除成功；功能实测软刷新生效且会话保持 Established |
| 65 | `neighbor strict-capability-match` | 支持 | `strict-capability-match` 与删除成功 |
| 66 | `neighbor timers` | 支持 | `timers 30 90` 与删除成功；配置低于默认 Hold 时间时提示 Warning；功能实测邻居显示 hold 30 / keepalive 10 |
| 67 | `neighbor unsuppress-map` | 支持（需激活地址族） | 激活地址族后 `unsuppress-map RM1` 与删除成功 |
| 68 | `neighbor update-source` | 支持 | `update-source loopback0` 与删除成功 |
| 69 | `neighbor weight` | 支持 | `weight 100` 与删除成功 |
| 70 | `neighbor fall-over bfd` | 支持 | `fall-over bfd` 与删除成功；功能实测 BFD 会话 Up，接口 shutdown 后邻居 45ms 内进入 Idle |
| 71 | `network` | 支持 | `network 203.0.113.1/32`、`network 203.0.113.0 route-map RM1` 均成功；功能实测前缀进入 BGP 表并发布 |
| 72 | `network synchronization` | 支持 | `network synchronization` 与删除成功；运行配置回显为 `no network synchronization` 形式 |
| 73 | `synchronization` | 支持 | `synchronization` 与删除成功；运行配置出现 `no synchronization` 行 |
| 74 | `router bgp` | 支持 | `router bgp 65001` 与 `no router bgp 65001` 成功 |
| 75 | `show debugging bgp` | 支持 | `show debugging bgp` 可执行 |
| 76 | `show ip bgp` | 支持 | `show ip bgp`、`show ip bgp 203.0.113.1/32`、`show ip bgp ipv4 unicast` 均成功 |
| 77 | `show ip bgp attribute-info` | 支持 | `show ip bgp attribute-info` 成功；`show ip bgp ipv4 unicast attribute-info` 被拒绝 |
| 78 | `show ip bgp cidr-only` | 支持 | `show ip bgp cidr-only` 成功 |
| 79 | `show ip bgp community` | 支持 | `show ip bgp community 65002:100` 与 `exact-match` 成功 |
| 80 | `show ip bgp community-info` | 支持 | `show ip bgp community-info` 成功 |
| 81 | `show ip bgp community-list` | 支持 | `show ip bgp community-list 10` 成功 |
| 82 | `show ip bgp dampening` | 支持 | `show ip bgp dampening dampened-paths/flap-statistics/parameters` 成功；无表项时提示无条目 |
| 83 | `show ip bgp filter-list` | 支持 | `show ip bgp filter-list ASPATH1` 成功 |
| 84 | `show ip bgp inconsistent-as` | 支持 | `show ip bgp inconsistent-as` 成功 |
| 85 | `show ip bgp neighbors` | 支持 | `show ip bgp neighbors`、`neighbors 10.0.12.2`、`advertised-routes`、`received-routes`、`routes` 在邻居存在时成功 |
| 86 | `show ip bgp paths` | 支持 | `show ip bgp paths` 成功 |
| 87 | `show ip bgp prefix-list` | 支持 | `show ip bgp prefix-list PL1` 成功 |
| 88 | `show ip bgp quote-regexp` | 支持 | `show ip bgp quote-regexp 65002` 成功 |
| 89 | `show ip bgp regexp` | 支持 | `show ip bgp regexp 65002` 成功 |
| 90 | `show ip bgp scan` | 支持 | `show ip bgp scan` 成功；`show ip bgp ipv4 unicast scan` 被拒绝 |
| 91 | `show ip bgp summary` | 支持 | `show ip bgp summary` 与 `show ip bgp ipv4 unicast summary` 成功 |
| 92 | `show ip bgp vpnv4 all` | 支持 | `show ip bgp vpnv4 all`、`all summary`、`all neighbors` 成功 |
| 93 | `show ip bgp vpnv4 rd` | 支持 | `show ip bgp vpnv4 rd 1:1`、`rd 1:1 summary`、`rd 1:1 neighbors` 成功 |
| 94 | `show ip bgp vpnv4 vrf` | 支持（部分子命令） | `show ip bgp vpnv4 vrf testvrf`、`neighbors`、`summary` 成功；`peer-group` 子命令被拒绝 |
| 95 | `timers` | 支持 | `timers bgp 30 90` 与 `no timers bgp` 成功 |
| 96 | `neighbor bfd interval` | 支持（删除语法） | `neighbor 10.0.12.2 bfd interval mintx 100 minrx 100 multiplier 3` 成功；删除命令为 `no neighbor 10.0.12.2 bfd interval`（不带参数），带参数形式被拒绝 |
| 97 | `max-paths` | 支持 | `max-paths ebgp 4`、`max-paths ibgp 4` 与删除成功 |
| 98 | `neighbor peer-group listen` | 不支持 | 实测 `neighbor group1 peer-group listen external` 返回 `% Invalid input`；`neighbor ?` 帮助无 listen 选项 |
| 99 | `neighbor listen-net` | 不支持 | 实测 `neighbor group1 listen-net 10.0.12.0/24` 返回 `% Invalid input` |
| 100 | `neighbor listen-as` | 不支持 | 实测 `neighbor group1 listen-as 65002` 返回 `% Invalid input` |
| 101 | `neighbor listen-as-segment` | 不支持 | 实测 `neighbor group1 listen-as-segment 65002 65010` 返回 `% Invalid input` |
| 102 | `show ip bgp vpnv4 vrf peer-group` | 不支持 | 实测 `show ip bgp vpnv4 vrf testvrf peer-group` 返回 `% Invalid input`；该子命令未实现 |

## 3. 与手册差异及额外发现

| 项 | 手册描述 | 实测行为 | 测试设计影响 |
| --- | --- | --- | --- |
| `bgp graceful-restart` / `neighbor capability graceful-restart` | 6.7.18、6.7.19、6.7.44 | 设备 `bgp ?` 无 graceful-restart，`neighbor capability ?` 仅 dynamic/orf/route-refresh；命令返回 Unrecognized/Invalid input | 优雅重启功能在当前版本不可用，不纳入测试用例，已移除对应 CLI/NEG/FUNC 用例 |
| 网段侦听 | 6.7.98~6.7.101 | `neighbor ?` 无 listen 相关子命令，四条命令均返回 `% Invalid input` | 网段侦听功能在当前版本不可用，不纳入测试用例，已移除对应 CLI/NEG/FUNC 用例 |
| `clear ip bgp vrf` | 6.7.31 写作 `clear ip bgp (A.B.C.D|*) vrf WORD` | 设备不接受 `clear ip bgp vrf ...`；接受 `clear ip bgp * vrf NAME in/out/soft` 与 `clear ip bgp A.B.C.D vrf NAME soft` | 脚本清理与刷新使用 `clear ip bgp * vrf NAME soft` 形式 |
| `show ip bgp vpnv4 vrf NAME peer-group` | 6.7.102 | 返回 `% Invalid input`，未实现 | 不纳入测试用例，已移除对应 CLI 用例 |
| `neighbor IP peer-group` 删除 | 手册仅列 `no neighbor IPADDRESS peer-group` | 删除成员使用 `no neighbor IP peer-group`（不带组名）；带组名形式被拒绝 | 清理命令不带组名 |
| `neighbor bfd interval` 删除 | 手册列 `no neighbor ... bfd interval { ... }` | 实际删除命令为 `no neighbor IP bfd interval`（不带参数） | 清理命令不带 mintx/minrx/multiplier |
| `bgp default local-preference` 删除 | 手册写作 `no default local-preference` | 实际使用 `no bgp default local-preference` | 清理命令以实测为准 |
| `bgp client-to-client reflection` | 手册列为配置命令 | 默认已使能，直接配置提示 `already set`；`no` 形式写入配置并关闭客户端互反射 | 反向/关闭场景使用 `no` 形式 |
| 地址族激活要求 | 部分 neighbor 策略命令手册未注明 | `remove-private-AS`、`route-reflector-client`、`send-community`、`soft-reconfiguration inbound`、`unsuppress-map`、`default-originate route-map` 等要求先在 `address-family ipv4 unicast` 下执行 `neighbor IP activate`，否则报 `% Activate the neighbor for the address family first` | 4.1 配置统一先激活地址族 |
| `neighbor route-reflector-client` | 手册未限制邻居类型 | eBGP 邻居报 `% Invalid command. Not an internal neighbor`，仅 iBGP 邻居可配置 | RR 用例使用同 AS 的 iBGP 邻居 |
| RR 反射路由下一跳 | 手册未说明 | 实测 RR 上配置 `neighbor C next-hop-self` 后，反射给客户端 C 的路由仍保持原始下一跳 `10.0.12.1`；C 无该网段路由时显示 `* i`、无最优路径 | RR 用例需在客户端配置到原始下一跳的静态路由或使用 loopback+IGP，或只校验 originator-id/cluster-list |
| 联盟外部邻居配置 | 手册未给出外部对端 remote-as 取值 | 子 AS A(65001)-B(65002) 之间 remote-as 填对端子 AS；联盟内 B 与外部 C(65003) 建连时，B 侧 `neighbor C remote-as 65003`、C 侧 `neighbor B remote-as 100`（联盟 ID）；C 看到 AS_PATH 为 `100` | 联盟用例按此配置，否则报 Bad Peer AS |
| 路由发布间隔 | 默认 advertisement-interval 30s | 实测修改路由/策略后，仅等待 3s 对端可能尚未收到新路由；使用 `clear ip bgp <peer> soft out/in` 或 ReadyCheck 等待 30s 以上 | 用例使用 ReadyCheck 并预留 30~60s 收敛窗口 |
| 额外命令 | 手册 6.7 节未列 | 设备实际支持 `neighbor route-map`、`neighbor local-as`、`neighbor password`、`neighbor route-server-client`、`neighbor collide-established`、`neighbor disallow-infinite-holdtime`、`neighbor dont-capability-negotiate`、`neighbor enforce-multihop`、`neighbor interface`、`bgp as-local-count`、`bgp bestpath dont-compare-originator-id`、`bgp bestpath tie-break-on-age`、`show ip bgp peer-group`、`show ip bgp route-map` 等 | 现有 `01-bgp_multiple_instance` 已使用 `neighbor route-map`；后续可按需补充用例 |

## 4. 功能实测记录

| 功能点 | 拓扑/配置 | 实测结果 |
| --- | --- | --- |
| EBGP 基础与 network 发布 | A(65001)-B(65002)，B `network 203.0.113.1/32` | 会话 Established（约 6s）；A BGP 表 `*> 203.0.113.1/32 10.0.12.2 ... 65002 i`；A 路由表 `B 203.0.113.1/32 [20/0] via 10.0.12.2` |
| IBGP next-hop-self | A(65001)-B(65002)-C(65002)，A 发布 203.0.113.1/32 | 未配置时 C 显示 `* i 203.0.113.1/32 10.0.12.1`，明细 `10.0.12.1 (inaccessible)`、无 best path、路由表无条目；B 配置 `neighbor 10.0.23.2 next-hop-self` 后 C 下一跳变为 10.0.23.1，出现 `best` 并安装路由 |
| 前缀列表入向过滤 | A 配置 `ip prefix-list ALLOW seq 10 permit 203.0.113.1/32` + `neighbor prefix-list ALLOW in` | 硬重置后 A 仅保留 203.0.113.1/32；追加 seq 20 permit 198.51.100.1/32 并软刷新后两条均学习；会话保持 Established |
| AS_PATH filter-list | A 配置 `ip as-path access-list ASFILTER deny ^65002$` 与 `permit .*`，`neighbor filter-list ASFILTER in` | A BGP 表为空、0 accepted prefixes；改为仅 permit ^65002$ 并软刷新后两条路由恢复 |
| community + local-preference | B route-map 出向设置 community 65002:100/200，`send-community both`；A community-list 10 匹配 65002:100，route-map 入向设 local-preference 200/100 | A 明细：203.0.113.1/32 `localpref 200`、`Community: 65002:100`；198.51.100.1/32 `localpref 100`、`Community: 65002:200`；BGP 表 LocPrf 列分别 200/100 |
| 路由聚合 summary-only | B 发布 203.0.113.1/32 与 203.0.114.1/32，配置 `aggregate-address 203.0.112.0/21 summary-only` | B BGP 表含 `*> 203.0.112.0/21`，两条明细标记 `s>`；A 仅学习 203.0.112.0/21，未学习两条明细；A 路由表安装聚合路由 |
| maximum-prefix | A `neighbor 10.0.12.2 maximum-prefix 2`，B 发布 3 条以上 | A 邻居 357ms 内进入 Idle，`Last Reset: due to BGP Notification sent`，`0 accepted prefixes, maximum limit 2`；A BGP 表与路由表清除；删除 maximum-prefix 后约 2.5s 恢复 Established |
| 邻居 timers | 两端 `neighbor ... timers 10 30` | `show ip bgp neighbors` 回显 `hold time is 30, keepalive interval is 10 seconds`，`Configured hold time is 30, keepalive interval is 10 seconds` |
| BFD 联动 | 接口 `bfd interval mintx 3 minrx 3 multiplier 3`，邻居 `fall-over bfd` | `show bfd session detail` 显示 `Session State : Up`；shutdown 主接口后约 45ms 邻居进入 Idle；恢复接口后约 6s 重新 Established |
| 软刷新 | A 配置 `neighbor soft-reconfiguration inbound`，修改前缀列表后 `clear ip bgp 10.0.12.2 soft in` | 会话保持 Established，未重置连接；路由按新策略增删，`Route refresh request: received 0, sent 1` |
| RR 路由反射 | A-B-C 均 AS 65001，B 为 RR 并配置两客户端 | C 收到 `203.0.113.1/32`，明细 `Originator: 1.1.1.1, Cluster list: 2.2.2.2`；因原始下一跳不可达显示无 best path；B 配置 `no bgp client-to-client reflection` 并重置会话后 C BGP 表为空 |
| 联盟 | A(子AS 65001)-B(子AS 65002) 联盟 ID 100；B-C 外部 AS 65003 | A-B 会话 `Neighbor under common administration`，B 表路径 `(65001)`；B-C 会话 B 侧 remote-as 65003、C 侧 remote-as 100 时 Established；C 表路径 `100`、明细 `valid, external, best` |
| 路由发布撤销时序 | B 删除 default-originate / redistribute static 后仅等待 2~3s | 对端仍保留路由；因默认 advertisement-interval 30s，需等待超过 30s 或执行硬/软刷新后再判定撤销 |

## 5. 实测证据文件

- 命令探测原始记录：`/tmp/opencode/bgp-cli-probe-results.json`、`/tmp/opencode/bgp-cli-probe2-results.json`、`/tmp/opencode/bgp-cli-probe3-results.json`、`/tmp/opencode/bgp-cli-probe4-results.json`。
- 功能探测原始记录：`/tmp/opencode/bgp-func-ab2-results.json`、`/tmp/opencode/bgp-func-ab3-results.json`、`/tmp/opencode/bgp-func-abc-results.json`、`/tmp/opencode/bgp-confed2-results.json`。
- 探测结束后已清理设备配置，DUTA/DUTB/DUTC `show running-config` 中 BGP、VRF、route-map、prefix-list、community-list、loopback 残留均为 0，并已删除临时拓扑。
