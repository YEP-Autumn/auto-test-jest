# 13-IPV6_ROUTE IPv6路由 功能点与场景清单

- 参考：`docs/references/XXX_UG_md/13_IPv6_路由配置指导.md`
- 说明：本文件列出 UG 二级子模块及其配置类功能点，并附当前已有用例；未列出的场景需继续补设计文档与用例。

## 1. 当前用例统计

| 二级子模块 | 当前用例数 | 当前用例 |
| --- | --- | --- |
| 01-ipv6_unicast_route IPv6单播路由配置 | 5 | 配置 IPv6 静态路由后运行配置包含对应路由；IPv6 静态 NULL0 路由安装为直接连接 null0；IPv6 静态路由支持管理距离 200 并显示；非法 IPv6 前缀长度与非法下一跳被拒绝；删除 IPv6 静态路由后配置与路由表同步移除 |
| 02-ospfv3 OSPFv3配置 | 4 | 创建 OSPFv3 进程并配置 router-id 后协议状态可查询；OSPFv3 进程支持 router-id 与管理距离配置；非法 OSPFv3 进程号 0 被拒绝；show ipv6 ospf 显示进程 ID 与路由器 ID |
| 03-ripng RIPng配置 | 5 | 配置 RIPng 基本定时器后协议状态显示对应时间参数；RIPng 支持静态路由重发布与定时器配置；RIPng 支持静态路由重发布与接口使能；非法 RIPng 定时器参数被拒绝；RIPng 删除进程后运行配置不再包含 router ipv6 rip |
| 04-ipv6_prefix_list IPv6 Prefix-list配置 | 5 | 配置 IPv6 Prefix-list 后详细查询显示序列与匹配规则；IPv6 Prefix-list 可作为 Route Map 匹配条件；IPv6 prefix-list 支持 seq 与 le 范围；非法 IPv6 prefix-list ge/le 范围被拒绝；删除 IPv6 prefix-list 后配置与查询同步清除 |
| 05-ipv6_pbr IPv6 PBR配置 | 3 | 配置 IPv6 PBR 后接口策略路由与路由图可查询；IPv6 PBR 支持 IPv6 ACL 匹配与下一跳策略；IPv6 PBR 非法下一跳被拒绝 |

## 2. UG 功能点清单

### 13.2 OSPFv3配置  
- 配置基本OSPFv3
- 配置优先级
- 配置OSPFv3 区域参数
- 配置OSPFv3 重分布路由
- 配置OSPFv3 Cost
- 配置监听OSPFv3

### 13.3 RIPng配置  
- 配置启用RIPng
- 配置Metric 参数
- 配置管理距离
- 配置重分布
- 配置水平分割参数
- 配置Timer
- 配置RIPng 路由过滤列表

### 13.4 IPv6 Prefix-list配置  
- 基础配置
- 配置RIPng 简单应用
- 配置Route-map 简单应用

### 13.5 IPv6 PBR配置  
- IPv6 PBR 配置

## 3. 场景补全规则

- 每个功能点至少设计：基线配置、正向验证、反向/边界验证。
- 对影响转发的功能点增加流量测试；无法构造流量的补充观测型用例。
- 每个新增场景同步新增设计文档，并更新本文件与模块 README。

