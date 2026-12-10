# 06-MULTICAST 组播 功能点与场景清单

- 参考：`docs/references/XXX_UG_md/06_组播配置指导.md`
- 说明：本文件列出 UG 二级子模块及其配置类功能点，并附当前已有用例；未列出的场景需继续补设计文档与用例。

## 1. 当前用例统计

| 二级子模块 | 当前用例数 | 当前用例 |
| --- | --- | --- |
| 01-ip_multicast_route IP组播路由配置 | 6 | 配置组播路由表项上限后 show ip mroute 显示对应阈值；组播路由表项上限支持边界值 1 并可恢复默认；使能组播路由后 show ip mroute 显示组播路由表；组播路由表项上限支持边界 2048，非法 0/65535/100000 被拒绝；show ip mroute count 与组播资源统计字段可查询；clear ip mroute * 可清空组播路由统计 |
| 02-igmp IGMP配置 | 5 | 三层接口配置 IGMP 版本与查询间隔后接口状态显示对应参数；IGMP 接口支持静态组与接口组播组数量限制；IGMP 接口支持版本、查询间隔与健壮变量配置；IGMP 接口限制与组计数可配置查询；非法 IGMP 版本被设备拒绝 |
| 03-pim_sm PIM-SM配置 | 4 | 三层接口使能 PIM-SM 后接口状态与运行配置包含 sparse-mode；PIM-SM 支持静态 RP 与 PIM-SSM 配置；PIM-SM 支持 sparse-mode、hello 间隔、DR 优先级与 RP 配置；未使能组播路由时 PIM-SM 配置给出告警但仍可保存 |
| 04-pim_dm PIM-DM配置 | 4 | 三层接口使能 PIM-DM 后接口状态与运行配置包含 dense-mode；PIM-DM 接口支持 DR 优先级参数配置；PIM-DM 支持 dense-mode 配置；PIM-DM 已使能时不能再切换为 PIM-SM |
| 05-igmp_snooping IGMP Snooping配置 | 5 | 使能 IGMP Snooping 与 fast-leave 后全局状态显示对应功能；IGMP Snooping 支持查询参数与静态组配置；IGMP Snooping 支持 VLAN 级 fast-leave 与 querier；IGMP Snooping 版本与全局参数可配置查询；非法 IGMP Snooping 版本被拒绝 |
| 06-mvr MVR配置 | 4 | 配置 MVR 与组播组后 show mvr 显示运行状态与组数量；MVR 支持源地址配置与组数量配置；MVR 使能并配置组后 show mvr 显示运行状态；MVR VLAN 需先配置 VLAN 接口，配置后显示 Multicast VLAN |

## 2. UG 功能点清单

### 6.1 IP组播路由配置  
- 配置组播路由规格

### 6.3 PIM-SM配置  
- 配置通用PIM Sparse-mode(静态RP)
- 配置通用PIM Sparse-mode(动态RP)
- 配置自举路由器
- 配置PIM-SSM

### 6.5 IGMP Snooping配置  
- 配置启用IGMP Snooping
- 配置IGMP Snooping 快速离开
- 配置IGMP Snooping 查询参数
- 配置IGMP Snooping 组播路由端口
- 配置IGMP Snooping 查询TCN
- 配置IGMP Snooping 报告抑制
- 配置静态组播组

## 3. 场景补全规则

- 每个功能点至少设计：基线配置、正向验证、反向/边界验证。
- 对影响转发的功能点增加流量测试；无法构造流量的补充观测型用例。
- 每个新增场景同步新增设计文档，并更新本文件与模块 README。

