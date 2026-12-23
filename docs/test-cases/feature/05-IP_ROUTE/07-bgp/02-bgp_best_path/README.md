# 02-bgp_best_path BGP 最优路径与状态机

- 脚本目录：`test/feature/05-IP_ROUTE/07-bgp/02-bgp_best_path/`
- 用例文档目录：`docs/test-cases/feature/05-IP_ROUTE/07-bgp/02-bgp_best_path/`
- 脚本数量：28
- 用例文档数量：28
- 上级索引：[README.md](../README.md)

## 子目录索引

| 子目录 | 目录索引 | 脚本数量 | 用例文档数量 |
| --- | --- | --- | --- |
| `cli/` | — | 11 | 11 |
| `func/` | [`func/README.md`](func/README.md) | 10 | 10 |
| `neg/` | — | 3 | 3 |
| `perf/` | [`perf/README.md`](perf/README.md) | 2 | 2 |
| `traffic/` | — | 2 | 2 |

## 脚本

当前目录无直属脚本。

## 设计文档

| 类型 | 序号 | 标题 | 文档 |
| --- | --- | --- | --- |
| cli | 0010 | 配置 bgp always-compare-med 后设备应写入运行配置，删除后应无残留 | [0010-IP_ROUTE-BGP_BEST_PATH_CLI.md](cli/0010-IP_ROUTE-BGP_BEST_PATH_CLI.md) |
| cli | 0020 | 配置 bgp bestpath as-path ignore 后设备应写入运行配置，删除后应无残留 | [0020-IP_ROUTE-BGP_BEST_PATH_CLI.md](cli/0020-IP_ROUTE-BGP_BEST_PATH_CLI.md) |
| cli | 0030 | 配置 bgp bestpath compare-confed-aspath 后设备应写入运行配置，删除后应无残留 | [0030-IP_ROUTE-BGP_BEST_PATH_CLI.md](cli/0030-IP_ROUTE-BGP_BEST_PATH_CLI.md) |
| cli | 0040 | 配置 bgp bestpath compare-routerid 后设备应写入运行配置，删除后应无残留 | [0040-IP_ROUTE-BGP_BEST_PATH_CLI.md](cli/0040-IP_ROUTE-BGP_BEST_PATH_CLI.md) |
| cli | 0050 | 配置 bgp bestpath med 后设备应写入运行配置，删除后应无残留 | [0050-IP_ROUTE-BGP_BEST_PATH_CLI.md](cli/0050-IP_ROUTE-BGP_BEST_PATH_CLI.md) |
| cli | 0060 | 配置 bgp default local-preference 后设备应写入运行配置，删除后应无残留 | [0060-IP_ROUTE-BGP_BEST_PATH_CLI.md](cli/0060-IP_ROUTE-BGP_BEST_PATH_CLI.md) |
| cli | 0070 | 配置 bgp deterministic-med 后设备应写入运行配置，删除后应无残留 | [0070-IP_ROUTE-BGP_BEST_PATH_CLI.md](cli/0070-IP_ROUTE-BGP_BEST_PATH_CLI.md) |
| cli | 0080 | 配置 neighbor weight 后设备应写入运行配置，删除后应无残留 | [0080-IP_ROUTE-BGP_BEST_PATH_CLI.md](cli/0080-IP_ROUTE-BGP_BEST_PATH_CLI.md) |
| cli | 0090 | 配置 max-paths 后设备应写入运行配置，删除后应无残留 | [0090-IP_ROUTE-BGP_BEST_PATH_CLI.md](cli/0090-IP_ROUTE-BGP_BEST_PATH_CLI.md) |
| cli | 0100 | 配置 bgp bestpath dont-compare-originator-id 后设备应写入运行配置，删除后应无残留 | [0100-IP_ROUTE-BGP_BEST_PATH_CLI.md](cli/0100-IP_ROUTE-BGP_BEST_PATH_CLI.md) |
| cli | 0110 | 配置 bgp bestpath tie-break-on-age 后设备应接受命令，删除后应无残留 | [0110-IP_ROUTE-BGP_BEST_PATH_CLI.md](cli/0110-IP_ROUTE-BGP_BEST_PATH_CLI.md) |
| neg | 0010 | 配置 bgp default local-preference 为 -1 或 4294967296 时设备应拒绝 | [0010-IP_ROUTE-BGP_BEST_PATH_NEG.md](neg/0010-IP_ROUTE-BGP_BEST_PATH_NEG.md) |
| neg | 0020 | 配置 neighbor weight 为 -1 或 65536 时设备应拒绝 | [0020-IP_ROUTE-BGP_BEST_PATH_NEG.md](neg/0020-IP_ROUTE-BGP_BEST_PATH_NEG.md) |
| neg | 0030 | 配置 max-paths ebgp/ibgp 为 1 或 65 时设备应拒绝 | [0030-IP_ROUTE-BGP_BEST_PATH_NEG.md](neg/0030-IP_ROUTE-BGP_BEST_PATH_NEG.md) |
| func | 0010 | BGP 同一前缀两条路径时优选 local-preference 更高的路径 | [0010-IP_ROUTE-BGP_BEST_PATH_FUN.md](func/0010-IP_ROUTE-BGP_BEST_PATH_FUN.md) |
| func | 0020 | 配置 weight 后设备应优选 weight 更高的 BGP 路径 | [0020-IP_ROUTE-BGP_BEST_PATH_FUN.md](func/0020-IP_ROUTE-BGP_BEST_PATH_FUN.md) |
| func | 0030 | 配置 local-preference 后设备应优选 local-preference 更高的 BGP 路径 | [0030-IP_ROUTE-BGP_BEST_PATH_FUN.md](func/0030-IP_ROUTE-BGP_BEST_PATH_FUN.md) |
| func | 0040 | 配置 AS_PATH prepend 后设备应优选 AS_PATH 更短的路径 | [0040-IP_ROUTE-BGP_BEST_PATH_FUN.md](func/0040-IP_ROUTE-BGP_BEST_PATH_FUN.md) |
| func | 0050 | 配置不同 origin 的路由后设备应按 IGP、EGP、Incomplete 顺序选路 | [0050-IP_ROUTE-BGP_BEST_PATH_FUN.md](func/0050-IP_ROUTE-BGP_BEST_PATH_FUN.md) |
| func | 0060 | 配置 MED 与 always-compare-med 后设备应按 MED 规则选择最优路径 | [0060-IP_ROUTE-BGP_BEST_PATH_FUN.md](func/0060-IP_ROUTE-BGP_BEST_PATH_FUN.md) |
| func | 0070 | 配置 bgp bestpath med missing-as-worst 后设备应将缺失 MED 视为最差选路 | [0070-IP_ROUTE-BGP_BEST_PATH_FUN.md](func/0070-IP_ROUTE-BGP_BEST_PATH_FUN.md) |
| func | 0080 | 同前缀存在 EBGP 与 IBGP 路径时设备应优选 EBGP 路径 | [0080-IP_ROUTE-BGP_BEST_PATH_FUN.md](func/0080-IP_ROUTE-BGP_BEST_PATH_FUN.md) |
| func | 0090 | 配置 router-id 与 compare-routerid 后设备应按 router-id 规则选路 | [0090-IP_ROUTE-BGP_BEST_PATH_FUN.md](func/0090-IP_ROUTE-BGP_BEST_PATH_FUN.md) |
| func | 0100 | 配置 max-paths 后设备应形成 ECMP 多路径并安装多个下一跳 | [0100-IP_ROUTE-BGP_BEST_PATH_FUN.md](func/0100-IP_ROUTE-BGP_BEST_PATH_FUN.md) |
| traffic | 0010 | 配置 max-paths 后测试仪流量应在多条等价路径间分担 | [0010-IP_ROUTE-BGP_BEST_PATH_TRAFFIC.md](traffic/0010-IP_ROUTE-BGP_BEST_PATH_TRAFFIC.md) |
| traffic | 0020 | ECMP 单路径故障后测试仪流量应切换到其余等价路径并保持转发 | [0020-IP_ROUTE-BGP_BEST_PATH_TRAFFIC.md](traffic/0020-IP_ROUTE-BGP_BEST_PATH_TRAFFIC.md) |
| perf | 0010 | BGP 前缀从配置完成到进入最优路径的收敛时间小于 10s | [0010-IP_ROUTE-BGP_BEST_PATH_PERF.md](perf/0010-IP_ROUTE-BGP_BEST_PATH_PERF.md) |
| perf | 0020 | 配置 BGP 前缀后设备应在 10s 内将前缀选为最优路径 | [0020-IP_ROUTE-BGP_BEST_PATH_PERF.md](perf/0020-IP_ROUTE-BGP_BEST_PATH_PERF.md) |
