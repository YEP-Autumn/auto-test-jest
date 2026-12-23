# BGP 协议功能调研与测试设计

> 调研对象：边界网关协议第 4 版（BGP-4，Border Gateway Protocol 4）及设备参考手册中的 BGP 命令集。
> 调研方式：标准文本分析、设备参考手册命令核对、真实设备 CLI 与功能实测。
> 实测设备：DUTA `172.16.9.104`（S4648T 3.4.0.4）、DUTB `172.16.9.107`（S4638PB 3.4.0.4）、DUTC `172.16.9.108`（S4624T 3.4.0.4）。
> 关联目录：`docs/test-cases/feature/05-IP_ROUTE/07-bgp/`、`test/feature/05-IP_ROUTE/07-bgp/`。
> 命令逐条实测矩阵见 [BGP_CLI_PROBE.md](BGP_CLI_PROBE.md)。

## 1. 结论摘要

1. BGP 是基于 TCP 179 端口的路径矢量外部网关协议，核心功能是自治系统（AS，Autonomous System）之间的可达性信息交换和策略控制。协议由 OPEN、UPDATE、NOTIFICATION、KEEPALIVE 四类消息和 Idle、Connect、Active、OpenSent、OpenConfirm、Established 六个状态组成。
2. BGP 的路由决策依赖路径属性，按 weight、local-preference、本地始发、AS_PATH 长度、origin、MED、eBGP/iBGP、IGP metric、router ID 的顺序比较。现有用例仅覆盖 local-preference 一条选路规则，其余属性选路和策略过滤尚未形成完整覆盖。
3. 设备参考手册第 6.7 节列出 102 条 BGP 命令。真实设备逐条探测结果：94 条支持或部分支持，8 条不支持（`bgp graceful-restart`、`bgp graceful-restart stalepath-time`、`neighbor capability graceful-restart`、`neighbor peer-group listen`、`neighbor listen-net`、`neighbor listen-as`、`neighbor listen-as-segment`、`show ip bgp vpnv4 vrf peer-group`）。此外发现 14 条手册未列出但设备实际支持的命令。
4. 真实设备功能实测已验证：EBGP 邻居建立与 `network` 发布、IBGP `next-hop-self`、前缀列表入向过滤、AS_PATH `filter-list` 过滤、community 与 local-preference 联动、`aggregate-address summary-only` 聚合、`neighbor maximum-prefix` 超限断开、邻居 timers 协商、BFD 联动快速断开、软刷新、路由反射器与联盟。
5. 实测发现多项与手册不一致或手册未说明的行为：邻居策略命令需先激活地址族；`neighbor peer-group` 删除不带组名；`neighbor bfd interval` 删除不带参数；`clear ip bgp vrf` 实际语法为 `clear ip bgp * vrf NAME ...`；RR 反射路由保持原始下一跳；联盟外部邻居需按“本端 remote-as 对端真实 AS、对端 remote-as 联盟 ID”配置；默认 advertisement-interval 为 30s，修改策略后需软/硬刷新或等待超过 30s 再判定。
6. 初期已有 BGP 用例共 29 条，集中在 `01-bgp_multiple_instance`（27 条）和 `02-bgp_best_path`（2 条）；现已扩展并覆盖基础 EBGP/IBGP、路由发布与聚合、前缀过滤、community、maximum-prefix、路由反射、软刷新和 BFD 联动切换等功能。
7. 按子功能将 BGP 划分为 8 个子分类：`01-bgp_multiple_instance`、`02-bgp_best_path`、`03-bgp_basic`、`04-bgp_route_advertise`、`05-bgp_route_policy`、`06-bgp_route_reflector`、`07-bgp_reliability`、`08-bgp_address_family`。完整测试清单见 [BGP_TEST_LIST.md](BGP_TEST_LIST.md)，共 250 条：CLI 110 条、NEG 49 条、FUNC 70 条、TRAFFIC 15 条、PERF 6 条；每条均在对应子分类/类型目录下生成用例设计文档。当前版本不支持的 8 条命令不纳入测试用例。


### 2.1 协议定位与消息类型

BGP 路由器通过 TCP 连接交换路由信息，TCP 端口号为 179。BGP 会话建立后，双方通过四类消息维护会话和路由：

| 消息 | 作用 | 关键字段 | 测试关注点 |
| --- | --- | --- | --- |
| OPEN | 建立会话并协商能力 | version、local AS、hold time、router ID、capabilities | 版本、AS 号、hold time 协商结果，地址族与 route-refresh 能力 |
| UPDATE | 通告或撤销 IPv4/IPv6 前缀及路径属性 | withdrawn routes、NLRI、path attributes | 前缀、next-hop、AS_PATH、MED、local-preference、community |
| NOTIFICATION | 报告错误并关闭会话 | error code、error subcode、data | remote-as 不匹配、maximum-prefix 超限、能力不匹配 |
| KEEPALIVE | 保活并确认 OPEN | 19 字节报文头 | keepalive 间隔、hold time 超时判定 |

### 2.2 有限状态机

BGP 邻居建立过程包含以下状态：

```text
Idle -> Connect -> OpenSent -> OpenConfirm -> Established
  ^        |           |            |
  |        v           v            v
  +------ Active <-----+------------+
```

| 状态 | 含义 | 常见观测命令 |
| --- | --- | --- |
| Idle | 初始状态，等待启动事件 | `show ip bgp neighbors` |
| Connect | 已发起 TCP 连接，等待完成 | `show ip bgp neighbors` |
| Active | TCP 连接失败，继续尝试建立连接 | `show ip bgp neighbors` |
| OpenSent | 已发送 OPEN，等待对端 OPEN | `show ip bgp neighbors` |
| OpenConfirm | 已收到 OPEN，等待 KEEPALIVE | `show ip bgp neighbors` |
| Established | 会话建立，可交换 UPDATE | `show ip bgp neighbors`、`show ip bgp summary` |

默认定时器为 Keepalive 60s、Hold 180s。`neighbor timers` 和 `timers bgp` 可修改邻居级或全局定时器，`show ip bgp neighbors` 回显 `hold time is`、`keepalive interval is` 及 `Last read` 剩余值。链路故障后默认等待 Hold 时间超时，或通过 BFD 在毫秒级检测故障。

### 2.3 邻居关系与地址族

| 能力 | 说明 | 关键命令 | 测试关注点 |
| --- | --- | --- | --- |
| EBGP | 不同 AS 之间建立邻居，默认要求直连 | `neighbor <IP> remote-as <AS>` | 会话 Established、AS_PATH 添加本地 AS |
| IBGP | 同一 AS 内建立邻居，默认不修改 next-hop，存在水平分割 | `router bgp <AS>` + 相同 AS 的 `remote-as` | 路由可达性、下一跳可达、路由反射或全互联 |
| 多跳 EBGP | 非直连邻居通过 loopback 建立会话 | `neighbor <IP> ebgp-multihop <COUNT>`、`update-source loopback0` | 静态路由可达、TTL 跳数、会话建立 |
| IPv4/IPv6 单播 | 分别交换 IPv4 与 IPv6 前缀 | `address-family ipv4`、`address-family ipv6` | 地址族激活、前缀学习、路由表安装 |
| VPNv4/EVPN | 多协议扩展，承载 VPN 与 EVPN 路由 | `address-family vpnv4`、EVPN 配置 | 现有 `01-bgp_multiple_instance` 已覆盖部分场景 |
| 多实例 | 通过 view 或 VRF 隔离 BGP 进程 | `router bgp <AS> view <NAME>` | 现有 `01-bgp_multiple_instance` 已覆盖 |
| 网段侦听 | 监听网段内动态邻居，按 listen-as 匹配 AS | `neighbor <TAG> peer-group listen external`、`listen-net`、`listen-as` | 动态邻居生成、Established、路由学习 |

### 2.4 路由发布与聚合

| 功能 | 命令 | 行为 | 测试关注点 |
| --- | --- | --- | --- |
| network 通告 | `network <PREFIX>` | 仅当本地路由表存在精确匹配前缀时发布 | 本地路由存在才进入 BGP 表，删除本地路由后撤销 |
| 路由重分布 | `redistribute connected`、`redistribute static` | 将指定来源路由引入 BGP | 引入路由的 origin 与度量，route-map 过滤 |
| 路由聚合 | `aggregate-address <PREFIX> summary-only`、`as-set` | 将明细路由聚合为一条，`summary-only` 抑制明细 | 聚合前缀、明细抑制标记 `s`、撤销后明细恢复 |
| 默认路由下发 | `neighbor <IP> default-originate` | 向指定邻居发布 0.0.0.0/0 | 仅指定邻居收到默认路由，删除配置后撤销 |
| 下一跳自身 | `neighbor <IP> next-hop-self` | 向 IBGP 邻居通告路由时将下一跳设置为自身 | IBGP 邻居下一跳可达性、路由表安装 |
| 路由同步 | `network synchronization`、`synchronization` | 控制 IBGP 路由是否等待 IGP 同步 | 默认关闭，开启后同步条件与路由安装 |

### 2.5 路径属性与最优路径选择

BGP 通过路径属性描述路由来源、策略和转发路径。设备参考手册中的主要属性及选路顺序如下：

| 优先级 | 属性 | 默认值 / 来源 | 比较方向 | 相关命令 |
| --- | --- | --- | --- | --- |
| 1 | weight | 本地配置，默认 0 | 数值越大越优 | `neighbor <IP> weight`、`set weight` |
| 2 | local-preference | 本地配置，默认 100 | 数值越大越优 | `bgp default local-preference`、`set local-preference` |
| 3 | 本地始发路由 | network/redistribute/aggregate 产生 | 本地始发优先 | `network`、`redistribute` |
| 4 | AS_PATH 长度 | 经过的 AS 数量 | 越短越优 | `set as-path prepend`、`bgp bestpath as-path ignore` |
| 5 | origin | IGP、EGP、Incomplete | IGP < EGP < Incomplete | `set origin` |
| 6 | MED | 邻居或本地设置，默认 0 | 数值越小越优，默认仅同 AS 比较 | `set metric`、`bgp always-compare-med`、`bgp bestpath med` |
| 7 | EBGP/iBGP | 协议类型 | EBGP 优于 iBGP | — |
| 8 | IGP metric | 到 NEXT_HOP 的 IGP 开销 | 越小越优 | — |
| 9 | router ID | 手工配置或接口地址 | 越小越优 | `bgp router-id`、`bgp bestpath compare-routerid` |

补充命令：`bgp deterministic-med` 控制 MED 比较顺序，`bgp bestpath med missing-as-worst` 将缺失 MED 视为最大值，`bgp bestpath compare-confed-aspath` 控制联盟 AS_PATH 比较。

### 2.6 策略与路由过滤

| 功能 | 命令 | 作用方向 | 测试关注点 |
| --- | --- | --- | --- |
| 前缀列表 | `ip prefix-list` + `neighbor <IP> prefix-list <NAME> in/out` | 入向或出向 | 序列匹配顺序、ge/le 范围、拒绝后路由撤销 |
| 分发列表 | `neighbor <IP> distribute-list <ACL> in/out` | 入向或出向 | ACL permit/deny 对发布和接收的影响 |
| AS_PATH 过滤 | `ip as-path access-list` + `neighbor <IP> filter-list <NAME> in/out` | 入向或出向 | 正则表达式匹配本地 AS、邻居 AS、空 AS_PATH |
| route-map | `route-map <NAME> permit/deny <SEQ>`、`match`、`set` | 邻居入向、出向或重分布 | 匹配前缀、community、AS_PATH、metric；设置 local-preference、MED、weight、community、as-path |
| community | `neighbor <IP> send-community`、`ip community-list` | 属性传递与匹配 | community 是否随 UPDATE 传递，匹配后策略是否生效 |
| 前缀数量限制 | `neighbor <IP> maximum-prefix <MAX>` | 入向 | 超限后会话断开或仅告警，路由清除与恢复 |
| 私有 AS 移除 | `neighbor <IP> remove-private-AS` | 出向 | 64512~65535 私有 AS 是否从 AS_PATH 移除 |
| 允许自身 AS | `neighbor <IP> allowas-in` | 入向 | AS_PATH 中出现本地 AS 时是否接收 |
| 未抑制路由 | `neighbor <IP> unsuppress-map` | 出向 | 聚合抑制后对指定邻居选择性恢复明细 |

### 2.7 路由反射、联盟与高可用

| 功能 | 命令 | 说明 | 测试关注点 |
| --- | --- | --- | --- |
| 路由反射器 | `neighbor <IP> route-reflector-client` | RR 将客户端路由反射给其他客户端或非客户端，避免 iBGP 全互联 | 客户端间路由反射、originator-id、cluster-list |
| 集群 ID | `bgp cluster-id <ID>` | 多 RR 场景标识同一集群 | cluster-list 中是否包含配置值 |
| 客户端互反射 | `bgp client-to-client reflection` / `no` | 控制客户端之间是否互相反射 | 关闭后客户端间路由不互传 |
| 联盟 | `bgp confederation identifier`、`bgp confederation peers` | 将大 AS 划分为多个子 AS，对外呈现统一联盟 AS | 联盟内子 AS 间 eBGP 建立、对外 AS_PATH 仅显示联盟 ID |
| 对等体组 | `neighbor <TAG> peer-group`、`neighbor <IP> peer-group <TAG>` | 多个邻居共享策略配置 | 组内策略统一生效、成员独立会话 |
| 路由刷新 | `neighbor <IP> capability route-refresh`、`clear ip bgp <IP> soft in/out` | 不中断会话重新应用策略 | 软刷新前后路由变化、会话保持 Established |
| 软重配置 | `neighbor <IP> soft-reconfiguration inbound` | 缓存入向 UPDATE 以支持软刷新 | 修改入向策略后无需硬重置 |
| 优雅重启 | `bgp graceful-restart`、`bgp graceful-restart stalepath-time` | 控制面重启期间保持转发并保留旧路由 | 重启期间流量保持、End-of-RIB 后老化 |
| BFD 联动 | `neighbor <IP> fall-over bfd` | 使用 BFD 快速检测邻居链路故障 | BFD 会话 Up/Down、BGP 邻居快速断开、切换丢包 |
| 阻尼 | `bgp dampening`、`clear ip bgp dampening` | 抑制频繁震荡路由 | 惩罚值、抑制与恢复时间 |
| 邻居管理 | `neighbor <IP> shutdown`、`clear ip bgp` | 手工关闭或重置邻居 | 会话断开、路由撤销、恢复后重建 |

### 2.8 设备命令清单概览

设备参考手册 `ch6_IP_路由命令.md` 第 6.7 节共列出 102 条 BGP 命令，按功能归类如下：

| 类别 | 命令编号范围 | 代表命令 |
| --- | --- | --- |
| 地址族与基础进程 | 6.7.1、6.7.74 | `address-family`、`router bgp` |
| 路由发布与聚合 | 6.7.2、6.7.47、6.7.71 | `aggregate-address`、`neighbor default-originate`、`network` |
| 选路参数 | 6.7.3~6.7.7、6.7.13~6.7.16 | `bgp always-compare-med`、`bgp bestpath med`、`bgp deterministic-med` |
| 反射与联盟 | 6.7.8~6.7.11、6.7.61 | `bgp cluster-id`、`bgp confederation identifier`、`neighbor route-reflector-client` |
| 稳定性与检测 | 6.7.12、6.7.17~6.7.20、6.7.70、6.7.95 | `bgp dampening`、`bgp fast-external-failover`、`bgp graceful-restart`、`neighbor fall-over bfd`、`timers` |
| 邻居属性与策略 | 6.7.39~6.7.69 | `neighbor prefix-list`、`neighbor filter-list`、`neighbor route-map`、`neighbor send-community`、`neighbor maximum-prefix`、`neighbor timers`、`neighbor weight` |
| 路由过滤对象 | 6.7.35~6.7.38 | `ip as-path access-list`、`ip community-list` |
| 网段侦听 | 6.7.98~6.7.101 | `neighbor peer-group listen`、`neighbor listen-net`、`neighbor listen-as` |
| 查询与维护 | 6.7.23~6.7.34、6.7.75~6.7.102 | `clear ip bgp`、`show ip bgp`、`show ip bgp neighbors`、`show ip bgp summary`、`show ip bgp dampening` |
| 其他 | 6.7.21、6.7.22、6.7.40~6.7.46、6.7.48、6.7.55、6.7.67、6.7.72、6.7.73、6.7.97 | `bgp router-id`、`neighbor description`、`neighbor passive`、`neighbor capability route-refresh`、`max-paths` |

设备 AS 号取值范围为 1~4294967295；私有 AS 范围为 64512~65535；`bgp confederation identifier` 和 `bgp confederation peers` 的取值范围为 1~65535。

设备实测还发现手册 6.7 节未列出的扩展命令：`neighbor route-map`、`neighbor local-as`、`neighbor password`、`neighbor route-server-client`、`neighbor collide-established`、`neighbor disallow-infinite-holdtime`、`neighbor dont-capability-negotiate`、`neighbor enforce-multihop`、`neighbor interface`、`bgp as-local-count`、`bgp bestpath dont-compare-originator-id`、`bgp bestpath tie-break-on-age`、`show ip bgp peer-group`、`show ip bgp route-map`、`clear ip bgp view`。这些命令在后续扩展用例时可按需纳入。

## 3. 设备实测能力与命令覆盖

### 3.1 实测环境与方式

| 项 | 值 |
| --- | --- |
| DUTA | 172.16.9.104，S4648T，Version 3.4.0.4 |
| DUTB | 172.16.9.107，S4638PB，Version 3.4.0.4 |
| DUTC | 172.16.9.108，S4624T，Version 3.4.0.4 |
| 连接方式 | Telnet，用户名 root，登录后进入 `Switch#` 特权视图 |
| 拓扑 | 通过拓扑后端创建双设备 A-B 与三设备 A-B-C 链路；A-B 使用 PortA，B-C 使用 PortB |
| 命令探测 | 对 102 条手册命令逐条执行正向与 `no` 形式，读取回显与 `show running-config`，探测后清理 |
| 功能探测 | 双设备验证 EBGP、发布、过滤、聚合、maximum-prefix、timers、BFD、软刷新；三设备验证 IBGP next-hop-self、RR、联盟 |
| 证据 | 原始 JSON 日志保存在 `/tmp/opencode/bgp-*-results.json`；逐条矩阵见 [BGP_CLI_PROBE.md](BGP_CLI_PROBE.md) |

### 3.2 命令覆盖统计与关键差异

- 手册命令总数 102 条，实测支持或部分支持 94 条，不支持 8 条。
- 不支持命令：编号 18 `bgp graceful-restart`、19 `bgp graceful-restart stalepath-time`、44 `neighbor capability graceful-restart`、98 `neighbor peer-group listen`、99 `neighbor listen-net`、100 `neighbor listen-as`、101 `neighbor listen-as-segment`、102 `show ip bgp vpnv4 vrf peer-group`。这些命令返回 `% Unrecognized command` 或 `% Invalid input`，帮助信息中也没有对应选项。
- 语法差异：
  - `bgp default local-preference` 删除命令实际为 `no bgp default local-preference`，手册写作 `no default local-preference`。
  - `clear ip bgp vrf` 被拒绝；实际使用 `clear ip bgp * vrf NAME in/out/soft` 或 `clear ip bgp A.B.C.D vrf NAME soft`。
  - `no neighbor IP peer-group` 删除成员时不带组名，带组名形式被拒绝。
  - `no neighbor IP bfd interval` 删除时不带 `mintx/minrx/multiplier` 参数。
  - `show ip bgp attribute-info`、`show ip bgp scan` 仅支持顶层形式，`show ip bgp ipv4 unicast attribute-info/scan` 被拒绝。
- 行为约束：
  - `remove-private-AS`、`route-reflector-client`、`send-community`、`soft-reconfiguration inbound`、`unsuppress-map`、`default-originate route-map` 等命令要求邻居已在对应地址族下 `activate`，否则提示 `% Activate the neighbor for the address family first`。
  - `neighbor route-reflector-client` 仅支持 iBGP 邻居，eBGP 邻居返回 `% Invalid command. Not an internal neighbor`。
  - `bgp client-to-client reflection` 默认已开启，直接配置提示 `% This value or option is already set`，需关闭时使用 `no` 形式。
  - 地址族支持 `ipv4 unicast`、`ipv4 vrf NAME`、`ipv6 unicast`、`vpnv4 unicast`、`l2vpn evpn`（需先全局配置 `evpn`）；帮助信息还列出 `vpnv6`。

### 3.3 功能实测结论

| 功能点 | 实测配置与结果 |
| --- | --- |
| EBGP 基础与 network | A(65001)-B(65002)，B `network 203.0.113.1/32`。约 6s 建立 Established；A BGP 表 `*> 203.0.113.1/32 10.0.12.2 ... 65002 i`，A 路由表 `B 203.0.113.1/32 [20/0] via 10.0.12.2` |
| IBGP next-hop-self | A(65001)-B(65002)-C(65002)。未配置时 C 显示 `* i 203.0.113.1/32 10.0.12.1`，明细 `10.0.12.1 (inaccessible)`，无 best path 且路由表无条目；B 配置 `neighbor 10.0.23.2 next-hop-self` 后 C 下一跳变为 10.0.23.1，出现 `best` 并安装路由 |
| 前缀列表过滤 | A 配置 `ip prefix-list ALLOW seq 10 permit 203.0.113.1/32` 与 `neighbor 10.0.12.2 prefix-list ALLOW in`，硬重置后仅保留 203.0.113.1/32；追加 seq 20 permit 198.51.100.1/32 并软刷新后两条均学习，会话保持 Established |
| AS_PATH filter-list | A 配置 `ip as-path access-list ASFILTER deny ^65002$`、`permit .*` 与 `neighbor filter-list ASFILTER in`，A BGP 表为空、0 accepted prefixes；改为仅 `permit ^65002$` 并软刷新后两条路由恢复 |
| community 与 local-preference | B 出向 route-map 设置 65002:100/200 并 `send-community both`；A `ip community-list 10 permit 65002:100` 与入向 route-map 设置 local-preference 200/100。A 明细分别显示 `localpref 200, Community: 65002:100` 与 `localpref 100, Community: 65002:200` |
| 路由聚合 summary-only | B 发布 203.0.113.1/32、203.0.114.1/32 并配置 `aggregate-address 203.0.112.0/21 summary-only`。B 表含聚合路由，两条明细标记 `s>`；A 仅学习聚合路由并安装到路由表 |
| maximum-prefix | A 配置 `neighbor 10.0.12.2 maximum-prefix 2`，B 发布 3 条以上。约 357ms 邻居进入 Idle，`Last Reset: due to BGP Notification sent`，`0 accepted prefixes, maximum limit 2`，BGP 表与路由表清除；删除配置后约 2.5s 恢复 Established |
| timers | 两端配置 `neighbor ... timers 10 30`，`show ip bgp neighbors` 回显 `hold time is 30, keepalive interval is 10 seconds`，并显示配置值 |
| BFD 联动 | 接口配置 `bfd interval mintx 3 minrx 3 multiplier 3`，邻居配置 `fall-over bfd`；`show bfd session detail` 为 `Session State : Up`；shutdown 主接口后约 45ms 邻居进入 Idle；恢复接口后约 6s 重新 Established。该实测只观测到 BGP 邻居状态变化，未同时发送流量；BGP 默认无 LFA/PIC 式预装转发，不能套用 OSPF LFA 的 50ms 指标，流量用例按 BFD 检测 + 本地备份路由切换的 500ms 级目标设计 |
| 软刷新 | A 配置 `neighbor soft-reconfiguration inbound`，修改前缀列表后执行 `clear ip bgp 10.0.12.2 soft in`；会话保持 Established，路由按新策略增删，`Route refresh request: received 0, sent 1` |
| 路由反射器 | A-B-C 均 AS 65001，B 配置两个 `route-reflector-client` 与 `bgp cluster-id 2.2.2.2`。C 收到 203.0.113.1/32，明细 `Originator: 1.1.1.1, Cluster list: 2.2.2.2`；因原始下一跳 10.0.12.1 不可达，C 显示 `* i` 无 best path。B 配置 `no bgp client-to-client reflection` 并重置会话后 C BGP 表为空 |
| 联盟 | A 子 AS 65001、B 子 AS 65002，均配置联盟 ID 100 与 `bgp confederation peers`；B-C 外部 AS 65003。A-B 会话显示 `Neighbor under common administration`，B 表路径 `(65001)`；B 侧 `neighbor C remote-as 65003`、C 侧 `neighbor B remote-as 100` 时 B-C Established，C 表路径 `100`、明细 `valid, external, best` |

### 3.4 能力边界与阻塞判定

| 能力 | 实测结论 | 测试处理 |
| --- | --- | --- |
| 优雅重启 | 当前版本不支持相关 3 条命令 | 不纳入测试用例，已移除对应 CLI/NEG/FUNC 用例 |
| 网段侦听 | 当前版本不支持 4 条 listen 命令 | 不纳入测试用例，已移除对应 CLI/NEG/FUNC/NEG 用例 |
| VPNv4 VRF peer-group 查询 | 当前版本不支持该子命令 | 不纳入测试用例，已移除对应 CLI 用例 |
| 其余 94 条命令 | 支持或部分支持 | 可按用例设计执行；语法差异按第 3.2 节处理 |

## 4. 现有用例覆盖与差距分析

### 4.1 现有用例统计

| 子模块 | 用例数 | 覆盖内容 |
| --- | --- | --- |
| `01-bgp_multiple_instance` | 27 | 多实例创建与删除、相同 AS 多实例、EBGP/IBGP、同设备建连、实例状态隔离、IPv4/IPv6 Unicast、VPNv4、EVPN、VRF、路由同步、重分布、BFD、default-originate、route-map、next-hop、router-id、邻居故障与 ECMP 流量 |
| `02-bgp_best_path` | 2 | local-preference 选路、前缀收敛时间小于 10s |
| 合计 | 29 | — |

### 4.2 覆盖差距

| 能力域 | 现有覆盖 | 差距 |
| --- | --- | --- |
| 基础 EBGP/IBGP | 仅在多实例 view 下覆盖建连 | 缺少单实例基础邻居、network 发布、next-hop-self、remote-as 不匹配反向用例 |
| 网段侦听 | 无 | UG 5.7 列出配置 BGP 网段侦听；当前版本不支持，不纳入本轮测试用例 |
| 路由发布与聚合 | 多实例中覆盖 network 和 redistribute | 缺少 aggregate-address summary-only、as-set、默认路由下发、发布撤销 |
| 路径属性选路 | 仅 local-preference | 缺少 weight、AS_PATH 长度、origin、MED、eBGP/iBGP、router ID 选路用例 |
| 策略与过滤 | 多实例 route-map 单点覆盖 | 缺少 prefix-list、filter-list、community-list、distribute-list、maximum-prefix、remove-private-AS |
| 路由反射与联盟 | 多实例 EVPN 场景间接使用 RR | 缺少 RR 客户端反射、cluster-id、关闭客户端互反射、联盟、peer-group 独立用例 |
| 高可用与运维 | 多实例 BFD 检测 | 缺少软刷新、graceful-restart、timers 协商、neighbor shutdown、BFD 故障切换流量用例 |

## 5. 测试设计

### 5.1 拓扑与地址规划

基础与策略用例使用双设备拓扑：

```text
+--------+                   +--------+
|        |--PortA <=> PortA--|        |
|  DUTA  |                   |  DUTB  |
|        |--PortC <=> PortC--|        |
+--------+                   +--------+
```

IBGP 下一跳、路由反射和联盟用例使用三设备链形拓扑：

```text
+--------+                   +--------+                   +--------+
|        |--PortA <=> PortA--|        |--PortB <=> PortB--|        |
|  DUTA  |                   |  DUTB  |                   |  DUTC  |
+--------+                   +--------+                   +--------+
```

BFD 故障切换流量用例使用三设备三角拓扑，测试仪连接 DUTA 与 DUTB：

```text
StreamPort.A <=> PortD--+--------+--PortA <=> PortA--+--------+--PortD <=> StreamPort.B
                        |  DUTA  |                   |  DUTB  |
                        +--------+--PortC <=> PortA--+--------+
                             |                           |
                             +-------PortC <=> PortC-----+
                                      DUTD
```

地址规划：

| 链路 / 接口 | 网段 | 端点地址 |
| --- | --- | --- |
| DUTA PortA - DUTB PortA | 10.0.12.0/24 | A=10.0.12.1，B=10.0.12.2 |
| DUTA PortC - DUTB PortC | 10.0.13.0/24 | A=10.0.13.1，B=10.0.13.2 |
| DUTB PortB - DUTC PortB | 10.0.23.0/24 | B=10.0.23.1，C=10.0.23.2 |
| DUTA PortC - DUTD PortA | 10.0.14.0/24 | A=10.0.14.1，D=10.0.14.2 |
| DUTD PortC - DUTB PortC | 10.0.24.0/24 | D=10.0.24.1，B=10.0.24.2 |
| Loopback0 | 主机路由 | A=1.1.1.1/32，B=2.2.2.2/32，C=3.3.3.3/32，D=4.4.4.4/32 |
| 测试仪侧 | 业务网段 | A 侧 192.0.2.0/24，B 侧 198.51.100.0/24 |

AS 规划：基础、策略、反射用例默认使用 DUTA=65001、DUTB=65002、DUTC=65003；IBGP 与反射用例三台设备统一使用 AS 65001；联盟用例使用 DUTA 子 AS 65001、DUTB 子 AS 65002、DUTC 外部 AS 65003，联盟标识 100。联盟外部邻居配置按实测结果：DUTB 上 `neighbor 10.0.23.2 remote-as 65003`，DUTC 上 `neighbor 10.0.23.1 remote-as 100`。RR 场景需在 DUTC 配置到原始下一跳网段的静态路由 `ip route 10.0.12.0/24 10.0.23.1`，或将 iBGP 会话与下一跳改为 loopback 并由 IGP/静态路由保证可达。

### 5.2 用例设计与测试清单

BGP 测试清单与子分类见 [BGP_TEST_LIST.md](BGP_TEST_LIST.md)，各用例设计文档位于对应子分类与类型目录：

- `03-bgp_basic/`：基础邻居、会话、EBGP/IBGP、多跳与基础 CLI/NEG。
- `04-bgp_route_advertise/`：network、redistribute、聚合、default-originate 与同步控制。
- `05-bgp_route_policy/`：前缀列表、AS_PATH 过滤、community、route-map、distribute-list、maximum-prefix、dampening 等。
- `06-bgp_route_reflector/`：RR、cluster-id、client-to-client reflection、联盟与 peer-group。
- `07-bgp_reliability/`：软刷新、route-refresh、timers、BFD、fast-external-failover、clear 与 debug。
- `08-bgp_address_family/`：address-family、IPv4/IPv6/VPNv4/EVPN、VRF 与地址族查询。
- `01-bgp_multiple_instance/`、`02-bgp_best_path/`：保留现有用例并补充对应清单中的 CLI/NEG/FUNC/TRAFFIC/PERF 设计文档。

### 5.3 CLI、反向与功能/流量/性能测试分类

| 类别 | 数量 | 覆盖内容 |
| --- | --- | --- |
| CLI | 109 | 手册 94 条支持/部分支持命令 + 实测支持但手册未列 15 条命令；每条命令含配置/回显/删除 |
| NEG | 47 | ASN、定时器、阈值、BFD 参数、max-paths、community-list、NAME 长度、非法前缀/正则/接口等边界 |
| FUNC | 48 | 邻居建立、路由发布、选路、策略、RR/联盟、软刷新、timers、BFD、dampening、ECMP、多实例/地址族 |
| TRAFFIC | 12 | EBGP/IBGP 转发、过滤转发、默认路由、ECMP、故障切换、路由撤销、VRF 隔离、EVPN |
| PERF | 5 | BGP 收敛、BFD 检测、主备切换、批量前缀刷新、邻居批量建立 |

### 5.4 观测面与判定

| 观测面 | 命令 / 方法 | 判定要点 |
| --- | --- | --- |
| 协议报文面 | 抓包解析 BGP OPEN/UPDATE/NOTIFICATION/KEEPALIVE | OPEN 中 AS 号、hold time、能力字段；UPDATE 中 NLRI、next-hop、AS_PATH、community；NOTIFICATION 错误码 |
| 协议状态面 | `show ip bgp neighbors`、`show ip bgp summary` | 状态为 `BGP state = Established`；记录 `hold time is`、`keepalive interval is`、`Last read`；异常时记录 `Last Reset` 原因 |
| 表项面 | `show ip bgp`、`show ip bgp <PREFIX>`、`show ip route <PREFIX>`、`show ip bgp neighbors <IP> advertised-routes` | BGP 表包含目标前缀、下一跳、AS_PATH、localpref、community 与最优标记 `>`；明细抑制标记 `s`；路由表安装 BGP 路由且下一跳正确 |
| 转发面 | `ping <PREFIX>`、测试仪收发统计 | 收敛后 ping 丢包率 0%；流量用例按各自 4.4 判据执行，BGP 无 PIC 时按 500ms 级目标判定并记录实测丢包 |
| 计数 / 告警面 | `show ip bgp neighbors` 的 Received/Sent messages、Connections established、Notification 计数；设备日志 | 邻居重置后连接建立次数递增；Notification 计数与错误原因符合场景；无异常告警 |
| 恢复 / 资源面 | 恢复配置后再次查询、`show running-config`、`show ip bgp summary` | 故障恢复后邻居、路由和属性恢复基线；清理后无 BGP 进程、邻居、前缀列表、route-map、community-list 残留 |

判定规则：

- 5.2 执行步骤全部成功、5.4 各观测面判据全部满足且清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 设备不接受相关命令、命令回显与参考手册不一致导致无法配置，或拓扑后端无法建立链路时，结论为 `Blocked`，记录缺失能力和现场。

### 5.5 风险与限制

| 风险 | 说明 | 处理 |
| --- | --- | --- |
| 设备能力差异 | 参考手册 102 条命令中 8 条在当前版本不支持，已从测试用例中移除；不同软件版本能力可能不同 | 后续版本新增能力时再补充对应 CLI/NEG/FUNC 用例 |
| 地址族激活顺序 | 多条邻居策略命令要求先执行 `neighbor IP activate` | 配置步骤统一在 `address-family ipv4 unicast` 下先激活邻居 |
| 发布间隔 30s | 默认 advertisement-interval 为 30s，修改策略或撤销路由后对端不会立即更新 | 使用 `clear ip bgp <IP> soft out/in` 或 `clear ip bgp <IP>` 触发刷新，并以 ReadyCheck 等待 30~60s |
| RR 反射下一跳 | 实测 RR 反射路由保留原始下一跳，客户端无路由时显示 `* i` 无 best path | 客户端配置到原始下一跳网段的静态路由，或改用 loopback + IGP 保证下一跳可达 |
| 联盟外部邻居 | 外部邻居 remote-as 需填联盟 ID，联盟内子 AS 间填对端子 AS | 按 5.1 节配置，错误配置会触发 Bad Peer AS Notification |
| 收敛时间受定时器影响 | 默认 Keepalive 60s、Hold 180s，故障检测可能接近 Hold 时间 | 需要快速切换的用例使用 BFD；普通故障用例等待时间按 Hold 时间加余量设置 |
| BGP 无 LFA/PIC 预装转发 | BGP 没有 OSPF LFA 式预计算备份下一跳，当前设备未暴露 BGP PIC/FRR 命令；BFD 仅缩短故障检测，不保证 50ms 转发倒换 | 流量用例按 500ms 级目标判定并实测记录；若产品要求 50ms，需增加 BGP PIC/FRR 能力前提与专项用例 |
| 策略过滤误伤 | 前缀列表、route-map 序列顺序或隐式拒绝会过滤全部路由 | 用例配置明确的 permit/deny 序列，并在步骤中校验正反两个方向 |
| 清理不完整 | BGP 进程、route-map、prefix-list、community-list、loopback 接口残留会影响后续用例 | 按各用例清理章节逐项删除实际配置对象，并检查运行配置无残留 |
| 测试仪拓扑 | 流量用例依赖测试仪端口与拓扑后端链路 | 拓扑或测试仪不可用时标记 `Blocked`，不将环境问题判为功能失败 |

## 6. 参考资料

| 资料 | 用途 |
| --- | --- |
| RFC 4271《A Border Gateway Protocol 4 (BGP-4)》 | BGP 消息类型、状态机、路径属性与选路规则 |
| RFC 4760《Multiprotocol Extensions for BGP-4》 | MP-BGP 地址族扩展 |
| RFC 2918《Route Refresh Capability for BGP-4》 | 路由刷新能力 |
| RFC 4724《Graceful Restart Mechanism for BGP》 | 优雅重启机制 |
| RFC 5880《Bidirectional Forwarding Detection (BFD)》 | BFD 检测机制 |
| `docs/references/XXX_UG_md/05_IP_路由配置指导.md` 5.7 节 | 设备 EBGP、IBGP、网段侦听配置示例 |
| `docs/references/XXX_commands_md/ch6_IP_路由命令.md` 6.7 节 | 设备 BGP 命令语法、参数与默认值 |
| [BGP_CLI_PROBE.md](BGP_CLI_PROBE.md) | 102 条 BGP 命令逐条实测结果与功能实测记录 |
