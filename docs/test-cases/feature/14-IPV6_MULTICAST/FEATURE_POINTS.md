# 14-IPV6_MULTICAST IPv6组播 功能点与场景清单

- 参考：`docs/references/XXX_UG_md/14_IPv6_组播配置指导.md`
- 说明：本文件列出 UG 二级子模块及其配置类功能点，并附当前已有用例；未列出的场景需继续补设计文档与用例。

## 1. 当前用例统计

| 二级子模块 | 当前用例数 | 当前用例 |
| --- | --- | --- |
| 01-ipv6_multicast_route IPv6组播路由配置 | 4 | 配置 IPv6 组播路由表项上限后查询显示对应阈值；使能 IPv6 组播路由后 show ipv6 mroute 显示路由表；IPv6 组播路由上限边界 100，非法 0/999999 被拒绝；clear ipv6 mroute * 可清空组播路由 |
| 02-mld MLD配置 | 4 | 三层接口配置 MLD 版本与查询间隔后接口状态显示对应参数；MLD 支持版本、查询间隔与健壮变量配置；MLD 接口限制与组记录状态可查询；非法 MLD 版本 3 被拒绝 |
| 03-pimv6_sm PIMv6-SM配置 | 4 | 三层接口使能 PIMv6-SM 并配置 RP 后运行配置包含对应命令；PIMv6-SM 支持静态 RP 与 PIMv6-SSM 配置；PIMv6-SM 支持 sparse-mode、静态 RP 与 SPT 阈值；非法 PIMv6 RP 地址被拒绝 |
| 04-mld_snooping MLD Snooping配置 | 5 | 使能 MLD Snooping 与 fast-leave 后全局状态显示对应功能；MLD Snooping 支持查询参数与静态组配置；MLD Snooping 支持 VLAN fast-leave 与 querier；MLD Snooping 支持版本 2 与 max-member-num 100；非法 MLD Snooping 版本 3 被拒绝 |
| 05-mvr6 MVR6配置 | 4 | 配置 MVR6 与 IPv6 组播组后 show mvr6 显示运行状态与组数量；MVR6 支持源地址配置与组数量配置；MVR6 支持 VLAN 与 IPv6 组播组配置；非法 MVR6 组地址被拒绝 |

## 2. UG 功能点清单

### 14.1 IPv6组播路由配置  
- 配置组播路由规格

### 14.3 PIMv6-SM配置  
- 配置通用PIMv6 Sparse-mode (静态RP)
- 配置通用PIMv6 Sparse-mode (动态RP)
- 配置自举路由器
- 配置PIMv6-SSM

### 14.4 MLD Snooping配置  
- 配置启用MLD Snooping
- 配置MLD Snooping 快速离开
- 配置MLD Snooping 查询参数（可选）
- 配置MLD Snooping 组播路由端口
- 配置MLD Snooping 查询TCN
- 配置MLD Snooping 报告抑制
- 配置静态组播组

## 3. 场景补全规则

- 每个功能点至少设计：基线配置、正向验证、反向/边界验证。
- 对影响转发的功能点增加流量测试；无法构造流量的补充观测型用例。
- 每个新增场景同步新增设计文档，并更新本文件与模块 README。

