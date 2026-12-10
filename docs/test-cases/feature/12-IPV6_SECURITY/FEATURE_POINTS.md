# 12-IPV6_SECURITY IPv6安全 功能点与场景清单

- 参考：`docs/references/XXX_UG_md/12_IPv6_安全配置指导.md`
- 说明：本文件列出 UG 二级子模块及其配置类功能点，并附当前已有用例；未列出的场景需继续补设计文档与用例。

## 1. 当前用例统计

| 二级子模块 | 当前用例数 | 当前用例 |
| --- | --- | --- |
| 01-dhcpv6_snooping DHCPv6 Snooping配置 | 6 | 配置 DHCPv6 Snooping 与信任端口后查询结果正确；DHCPv6 Snooping 支持 remote-id option 配置；DHCPv6 Snooping 支持 VLAN 绑定与 remote-id option；DHCPv6 Snooping 信任端口在 trusted-sources 中显示；DHCPv6 Snooping 统计计数可查询并可清零；DHCPv6 Snooping 绑定不存在的 VLAN 被拒绝 |
| 02-nd_ra_guard IPv6 ND RA Guard配置 | 3 | 当前版本设备拒绝不支持的 IPv6 ND RA Guard 命令；当前版本不支持 ND RA Guard 命令；无 ND RA Guard 使能命令时运行配置不产生残留 |
| 03-nd_snooping ND Snooping配置 | 3 | 当前版本设备拒绝不支持的 IPv6 ND Snooping 命令；当前版本不支持 ND Snooping 命令；ND Snooping 不可用时无绑定表查询命令 |

## 2. UG 功能点清单

## 3. 场景补全规则

- 每个功能点至少设计：基线配置、正向验证、反向/边界验证。
- 对影响转发的功能点增加流量测试；无法构造流量的补充观测型用例。
- 每个新增场景同步新增设计文档，并更新本文件与模块 README。

