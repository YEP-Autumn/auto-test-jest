# 05-IP_ROUTE IP路由 功能点与场景清单

- 参考：`docs/references/XXX_UG_md/05_IP_路由配置指导.md`
- 说明：本文件列出 UG 二级子模块及其配置类功能点，并附当前已有用例；未列出的场景需继续补设计文档与用例。

## 1. 当前用例统计

| 二级子模块 | 当前用例数 | 当前用例 |
| --- | --- | --- |
| 01-ip_unicast_route IP单播路由配置 | 24 | 测试静态路由；测试VRF；配置默认静态路由后，未匹配明细路由的流量经默认网关转发且路由表显示默认路由；多条静态路由共用同一网关时，远端网络与主机路由均被安装且目的地址可达；同一目的网络配置管理距离不同的静态路由时，优选管理距离较小的路由；同一目的网络配置两条等价静态路由时，两个下一跳均被优选形成多路径；… |
| 02-rip RIP配置 | 3 | 配置 RIP 进程与 network 后 show ip protocols 显示对应网络；RIP 支持版本、默认 Metric 与定时器参数配置；RIP 支持版本、网络、被动接口与定时器配置 |
| 03-ospf OSPF配置 | 46 | 创建 OSPF 进程并配置 router-id 与 area 后状态可查询；OSPF 进程支持区域、被动接口与默认路由引入；环形组网启用 OSPF LFA 后邻居 Full 且存在受保护前缀；A-B 主链路故障后，OSPF LFA 将流量切换到 A-D-C 备份路径并恢复；B 节点故障后，OSPF LFA 通过 A-D-C 路径绕开故障节点并恢复；链形组网无可用备份路径时，LFA 保护前缀数为 0 且链路故障后路由不可达；… |
| 04-prefix_list Prefix List配置 | 4 | 配置前缀列表后 show ip prefix-list 显示序列与匹配规则；Prefix List 支持多序列 permit/deny 与详细命中信息查询；前缀列表支持 seq、permit/deny 与 ge/le 范围；删除前缀列表后运行配置与查询结果同步清除 |
| 05-route_map Route Map配置 | 4 | 配置 route-map 的 match 与 set 后 show route-map 显示对应规则；Route Map 支持 deny 与 permit 多序列组合；Route-Map 支持 match 前缀列表与 set metric 子句；Route-Map 支持同一名称下 permit 与 deny 多个序列 |
| 06-pbr 策略路由(PBR)配置 | 2 | 配置 PBR ACL 与 route-map 并绑定三层接口后可查询策略；PBR 支持 ACL 匹配与下一跳策略应用 |
| 07-bgp BGP配置 | 25 | 设备支持创建和删除多个BGP实例；设备支持使用相同的AS号创建多个BGP实例；测试BGP多实例支持建立EBGP；测试BGP多实例支持建立IBGP；测试BGP多实例和同一设备建立连接；测试BGP多实例状态相互独立；… |
| 08-isis ISIS配置 | 3 | 创建 IS-IS 进程并配置 NET 后运行配置包含对应条目；IS-IS 支持在三层接口使能并查询运行配置；IS-IS 支持 NET 与 level-1 类型配置 |

## 2. UG 功能点清单

### 5.2 RIP配置  
- 配置启用rip
- 配置rip 版本
- 配置Metric 参数
- 配置管理距离
- 配置重发布
- 配置水平分割参数
- 配置定时器
- 配置RIP 路由过滤列表
- 配置RIPv2 验证(single key)
- 配置RIPv2 MD5 验证(multiple keys)

### 5.3 OSPF配置  
- 配置基本OSPF
- 配置优先级
- 配置OSPF 区域参数
- 配置OSPF 重分布路由
- 配置OSPF Cost
- 配置OSPF 认证
- 配置OSPF 认证密文(明文认证方式)
- 配置OSPF 认证密文(MD5 认证方式)
- 配置OSPF GR

### 5.4 Prefix List配置  
- 基础配置
- 配置Rip 简单应用
- 配置Route-map 简单应用

### 5.5 Route Map配置  
- 配置route-map 应用到OSPF
- 配置route-map 应用到BGP

### 5.6 策略路由(PBR)配置  
- PBR 配置
- 配置PBR 与BFD 联动

### 5.7 BGP配置  
- 配置EBGP
- 配置IBGP
- 配置BGP 网段侦听（当前 Version 3.4.0.4 实测不支持 listen 命令，能力探测失败记 Blocked）
- 功能调研、102 条命令实测矩阵与测试设计见 [`07-bgp/BGP_RESEARCH.md`](07-bgp/BGP_RESEARCH.md)、[`07-bgp/BGP_CLI_PROBE.md`](07-bgp/BGP_CLI_PROBE.md)
- 新增设计子模块：`03-bgp_basic`、`05-bgp_route_policy`、`06-bgp_route_reflector`、`07-bgp_reliability`

### 5.8 ISIS配置  
- 配置基本ISIS

## 3. 场景补全规则

- 每个功能点至少设计：基线配置、正向验证、反向/边界验证。
- 对影响转发的功能点增加流量测试；无法构造流量的补充观测型用例。
- 每个新增场景同步新增设计文档，并更新本文件与模块 README。

