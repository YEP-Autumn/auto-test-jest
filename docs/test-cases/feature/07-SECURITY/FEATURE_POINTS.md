# 07-SECURITY 安全性 功能点与场景清单

- 参考：`docs/references/XXX_UG_md/07_安全性配置指导.md`
- 说明：本文件列出 UG 二级子模块及其配置类功能点，并附当前已有用例；未列出的场景需继续补设计文档与用例。

## 1. 当前用例统计

| 二级子模块 | 当前用例数 | 当前用例 |
| --- | --- | --- |
| 01-port_security 端口安全配置 | 6 | 接口使能端口安全并配置最大 MAC 数后运行配置包含对应命令；端口安全支持 restrict 违规动作与静态安全 MAC；端口安全违规动作 restrict 丢弃未授权源 MAC 流量；端口安全最大 MAC 数与静态安全表项可查询；端口安全违规动作支持 errdisable，非法 shutdown 被拒绝；端口安全最大 MAC 数支持边界 0（不限制） |
| 02-vlan_security VLAN安全配置 | 6 | 配置 VLAN MAC 数量限制后运行配置包含对应条目；VLAN 安全支持 MAC 超限 warn 动作；VLAN 安全支持 discard 动作与 MAC 学习关闭；VLAN 安全支持 forward 动作；非法 VLAN MAC 上限与非法动作被拒绝；VLAN MAC 上限边界 65535 可配，65536 被拒绝 |
| 03-time_range 时间段配置 | 6 | 配置周期时间段后 show time-range 显示周期规则；Time-Range 支持周期时间段与绝对时间段配置；Time-Range 支持多条周期规则并存；非法周期时间 25:00 被设备拒绝；ACL 规则可绑定 Time-Range；Time-Range 绝对时间开始晚于结束被拒绝 |
| 04-access_control_list 访问控制列表配置 | 5 | 创建 IPv4 访问控制列表并添加规则后运行配置包含对应条目；ACL deny 规则命中后 IPv4 流量被丢弃；ACL permit 规则命中后 IPv4 流量正常转发；ACL 规则可按名称查询显示；ACL 支持按序号删除单条规则 |
| 05-extended_access_control_list 扩展访问控制列表配置 | 5 | 创建扩展 IPv4 访问控制列表并添加规则后运行配置包含对应条目；扩展 ACL deny 规则命中后 IPv4 流量被丢弃；扩展 ACL permit 规则命中后 IPv4 流量正常转发；扩展 ACL 支持 TCP/UDP 端口匹配规则；扩展 ACL 非法协议与非法端口被拒绝 |
| 06-ipv6_access_control_list IPv6访问控制列表配置 | 4 | 创建 IPv6 访问控制列表并添加规则后运行配置包含对应条目；IPv6 ACL 支持 deny/permit 规则并可按名称查询；IPv6 ACL 支持按序号删除规则；IPv6 ACL 非法前缀与非法规则被拒绝 |
| 07-port_group Port-Group配置 | 4 | 创建 Port-Group 并加入成员接口后可查询运行配置；端口组支持批量绑定物理端口；端口组成员可添加与删除；超长端口组名称被拒绝 |
| 08-vlan_group VLAN-Group配置 | 4 | 创建 VLAN-Group 并加入成员 VLAN 后可查询运行配置；VLAN 组支持将多个已存在 VLAN 聚合；VLAN 组成员可添加与删除；VLAN 组不能加入不存在的 VLAN |
| 09-copp COPP控制面策略配置 | 4 | 创建控制面 ACL 后运行配置包含对应规则；COPP 支持控制面 class-map 与 policy-map 限速策略；COPP 策略显示 policer CIR 参数；COPP 非法 CIR 999999999 被拒绝 |
| 10-dot1x Dot1x配置 | 1 | 802.1X 认证功能涉及接入认证，按环境要求跳过 |
| 11-guest_vlan Guest VLAN配置 | 1 | Guest VLAN 依赖 802.1X 认证，按环境要求跳过 |
| 12-arp_inspection ARP Inspection配置 | 6 | VLAN 使能 ARP Inspection 后可查询运行配置；ARP Inspection 支持启用 IP 合法性校验；ARP Inspection 信任端口配置可在运行配置中查看；ARP Inspection 支持源/目的 MAC 与 IP 三重校验开关；ARP Inspection 接口默认状态为 untrusted；ARP Inspection 支持仅开启目的 MAC 校验 |
| 13-dhcp_snooping DHCP Snooping配置 | 5 | 使能 DHCP Snooping 并指定 VLAN 后可查询运行配置；DHCP Snooping 信任端口在信任源列表中显示；DHCP Snooping 支持 option82 与统计查询；DHCP Snooping 绑定不存在的 VLAN 被拒绝；DHCP Snooping 可为已创建 VLAN 使能 |
| 14-ip_source_guard IP Source Guard配置 | 5 | 接口使能 IP Source Guard 检查后运行配置包含对应条目；IP Source Guard 支持静态 IP/MAC/VLAN/接口绑定与校验项；IP Source Guard 支持 IPv6 绑定表项；IP Source Guard 非法 MAC 与非法 IP 绑定被拒绝；IP Source Guard 支持 ip-vlan 与 ip-mac-vlan 校验模式 |
| 15-private_vlan 私有VLAN配置 | 6 | 配置私有 VLAN 主 VLAN 与主机端口后运行配置包含对应条目；私有 VLAN 隔离端口之间不能互相转发流量；私有 VLAN community 主机端口与辅助 VLAN 关联；私有 VLAN promiscuous 端口模式可配置并查询；私有 VLAN 关联不存在的 VLAN 被拒绝；私有 VLAN 汇总表显示主/辅助 VLAN 与 community 端口 |
| 16-aaa AAA配置 | 1 | AAA 认证登录功能，按环境要求跳过 |
| 17-port_isolation 端口隔离配置 | 6 | 配置端口隔离模式与隔离组后 show port-isolate 可查询；同一端口隔离组内的两个端口不能互相转发流量；端口隔离支持 all 模式与隔离组划分；端口隔离组支持边界 16，非法 31 被拒绝；端口隔离 L2 模式显示默认隔离模式；端口隔离组 0 与 17 超出范围被拒绝 |
| 18-ddos DDoS配置 | 6 | 配置 ICMP 拦截最大计数后运行配置包含对应条目；DDoS 防护支持 ICMP/TCP/UDP 最大计数分别配置；DDoS 防护支持 TCP 最大计数与统计查询；DDoS 最大计数支持 0 边界，超上限 100000 被拒绝；clear ip-intercept statistics 后统计归零；DDoS 支持 UDP/TCP 最大计数分别配置 |
| 19-key_chain Key Chain配置 | 6 | 创建 Key Chain 与密钥后 show key chain 显示对应条目；Key Chain 支持 accept-lifetime 与 send-lifetime；Key Chain 支持多个 key 及其独立密钥；Key Chain 支持 key 0 与 accept/send lifetime；非法 Key 编号 9999 被拒绝；Key Chain 非法 accept-lifetime 时间被拒绝 |
| 20-port_block Port-Block配置 | 3 | 接口阻塞未知单播后运行配置包含 port-block 条目；Port-Block 支持广播、已知单播与已知组播分别阻塞；port-block 非法阻塞类型被拒绝 |
| 21-macsec MACSec配置 | 2 | 接口配置 MACSec 与 MKA 参数后运行配置包含对应条目；MACsec 支持 desire 模式与 MKA PSK 配置 |
| 22-global_acl 全局ACL配置 | 4 | 使能全局 ACL 后运行配置包含 global-acl；全局 ACL 使能后提示需要重载才能生效；全局 ACL 关闭操作提示需重载生效；全局 ACL 未重载时 access-group global input 不可应用 |

## 2. UG 功能点清单

### 7.2 VLAN安全配置  
- 配置VLAN MAC 地址限制
- 配置VLAN MAC 地址学习

### 7.3 时间段配置  
- 配置绝对时间段
- 配置周期时间段

### 7.7 Port-Group配置  
- 配置端口聚合组

### 7.8 VLAN-Group配置  
- 配置Vlan 聚合组

### 7.10 Dot1x配置  
- dot1x 基础配置
- 服务器端配置

### 7.14 IP Source Guard配置  
- 配置ip source guard

### 7.16 AAA配置  
- 配置Radius 认证
- 配置TACACS+ 认证

### 7.22 全局ACL配置  
- 全局ACL 配置

## 3. 场景补全规则

- 每个功能点至少设计：基线配置、正向验证、反向/边界验证。
- 对影响转发的功能点增加流量测试；无法构造流量的补充观测型用例。
- 每个新增场景同步新增设计文档，并更新本文件与模块 README。

