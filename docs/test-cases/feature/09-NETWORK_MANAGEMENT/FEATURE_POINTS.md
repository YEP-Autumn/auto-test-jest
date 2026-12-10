# 09-NETWORK_MANAGEMENT 网络管理 功能点与场景清单

- 参考：`docs/references/XXX_UG_md/09_网络管理配置指导.md`
- 说明：本文件列出 UG 二级子模块及其配置类功能点，并附当前已有用例；未列出的场景需继续补设计文档与用例。

## 1. 当前用例统计

| 二级子模块 | 当前用例数 | 当前用例 |
| --- | --- | --- |
| 01-network_diagnostic 网络诊断配置 | 8 | 网络诊断 ping 本机地址可收到全部应答；ping 与 traceroute 本机地址可执行并返回统计；非法 ping 目标地址被拒绝；当前版本 traceroute 不支持 hop 与 source 选项；连续两次 ping 本机地址均成功；ping 广播地址与 0.0.0.0 返回网络不可达；… |
| 02-ntp NTP配置 | 7 | 配置 NTP 服务器、鉴权 key 与认证后 show ntp 显示对应配置；NTP 支持带外管理口服务器与单播对端配置；NTP 支持多个服务器与 prefer 优先级配置；非法 NTP 服务器地址被拒绝；NTP 支持认证密钥、trustedkey 与 peer 配置；clear ntp statistics 后计数与重置时间归零；… |
| 03-ptp PTP配置 | 9 | 设备可查询 PTP 全局状态且包含时钟域与状态字段；PTP 支持配置时钟域与边界时钟类型；PTP 支持时钟类型、domain 与 priority1 配置；非法 PTP domain 300 被拒绝；PTP 支持 priority2 与 domain 0 配置；非法 PTP 时钟类型 foo 被拒绝；… |
| 04-loopback Loopback配置 | 7 | 创建 Loopback 接口并配置地址后接口 UP 且本机地址可达；Loopback 接口支持地址配置并生成直连路由；Loopback 非法掩码 33 被拒绝；Loopback 支持主地址与 secondary 地址；删除 Loopback 后直连路由同步撤销；Loopback 接口不允许配置 MTU；… |
| 05-l2_ping L2 Ping配置 | 5 | 接口使能 L2 Ping 响应后状态查询显示对应接口；l2 ping response 可在接口使能并写入运行配置；非法 l2 ping MAC 地址被拒绝；关闭 l2 ping response 后运行配置恢复默认；l2 ping 非法接口名被拒绝 |
| 06-rmon RMON配置 | 7 | 接口创建 RMON 统计与历史采集后 show rmon 可查询到条目；RMON 支持创建事件并显示事件类型与 community；RMON etherStats 统计组可采集接口计数；RMON event 与 history 配置可查询；RMON event 描述与 history 单桶采样可查询；RMON 统计组 owner 与接口计数可查询；… |
| 07-snmp SNMP网络管理配置 | 10 | 使能 SNMP 并配置 view 与 community 后运行配置包含对应条目；SNMP 支持团体字、联系人与位置配置；SNMP 服务使能与关闭状态可查询；非法 SNMP 团体字权限 rw 被拒绝；SNMP 支持 group、access、target-address 与 engineID；SNMP 支持 read-write 团体字并可删除；… |
| 08-sflow Sflow配置 | 8 | 使能 sFlow 并配置 agent 与采样间隔后 show sflow 显示对应参数；sFlow 支持配置 collector 并显示地址与端口；sFlow 支持 agent、collector 与 counter interval 配置；sFlow 端口采样率配置在 show sflow 中显示；非法 sFlow agent 地址与 collector 端口被拒绝；sFlow counter interval 非法 0/3600 被拒绝；… |
| 09-lldp LLDP配置 | 8 | 使能 LLDP 并配置定时器后本地配置显示使能与定时器参数；LLDP 支持接口 txrx 使能并显示全局状态；LLDP 支持全局定时器、holdtime 与 system-name 配置；LLDP 统计显示端口收发、丢弃与 TLV 计数；非法 LLDP 发送间隔 0 被拒绝；LLDP 支持 system-description 配置；… |
| 10-ipfix IPFIX配置 | 7 | 创建 IPFIX recorder/sampler/exporter/monitor 后 show ipfix 可查询对象；IPFIX exporter 显示端口、TTL、数据与模板周期；IPFIX 缓存资源统计可查询；超长 IPFIX exporter 名称被拒绝；IPFIX recorder 支持描述信息配置；IPFIX sampler 默认速率与采样模式可查询；… |
| 11-hardware_monitor Hardware Monitor配置 | 7 | 配置 buffer micro-burst 监控后状态查询显示使能与阈值；Hardware Monitor 支持配置延迟事件阈值；Hardware Monitor 阈值 low 大于 high 被拒绝；Hardware Monitor micro-burst 使能与默认阈值显示；Hardware Monitor 合法阈值 low 32 high 3200 生效；Hardware Monitor 关闭后事件状态恢复 disable；… |

## 2. UG 功能点清单

### 9.2 NTP配置  
- 配置client/server 模式带内连接方式
- 配置client/server 模式带外连接方式
- NTP 服务器配置

### 9.3 PTP配置  
- 配置边界时钟/普通时钟
- 配置透传时钟

### 9.4 Loopback配置  
- 配置external 环回模式
- 配置internal 环回模式

### 9.7 SNMP网络管理配置  
- 团体字符串配置
- SNMPv3 Groups, Users and Accesses 配置
- SNMPv1 和SNMPv2 的notifications 配置
- SNMPv3 的notifications 配置

### 9.10 IPFIX配置  
- IPFIX 基本配置

### 9.11 Hardware Monitor配置  
- Buffer Monitor 配置
- Latency Monitor 配置
- 通告功能配置

## 3. 场景补全规则

- 每个功能点至少设计：基线配置、正向验证、反向/边界验证。
- 对影响转发的功能点增加流量测试；无法构造流量的补充观测型用例。
- 每个新增场景同步新增设计文档，并更新本文件与模块 README。

