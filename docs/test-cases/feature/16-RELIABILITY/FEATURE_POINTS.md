# 16-RELIABILITY 可靠性 功能点与场景清单

- 参考：`docs/references/XXX_UG_md/16_可靠性配置指导.md`
- 说明：本文件列出 UG 二级子模块及其配置类功能点，并附当前已有用例；未列出的场景需继续补设计文档与用例。

## 1. 当前用例统计

| 二级子模块 | 当前用例数 | 当前用例 |
| --- | --- | --- |
| 01-bhm BHM配置 | 3 | 使能 BHM 心跳监控后 show heart-beat-monitor 显示监控状态；BHM 心跳监控使能后显示各协议模块状态；BHM 使能后显示模块心跳状态与重激活信息 |
| 02-efm_oam EFM OAM配置 | 5 | 接口使能 EFM OAM 并设置主动模式后运行配置与发现信息正确；EFM OAM 支持 active 模式与链路监控；EFM OAM 支持 min-rate、timeout 与 remote-loopback；EFM OAM 统计显示信息 PDU 与故障记录；非法 EFM OAM 模式被拒绝 |
| 03-cfm CFM配置 | 5 | 配置 CFM 域与服务后运行配置包含对应条目；CFM 维护域与服务的 VLAN 绑定关系可查询；CFM 域服务与 trunk MEP 可配置并查询；非法 CFM 域等级 8 被拒绝；CFM MEP interval 4 生效并随 trunk 模式保留 |
| 04-cpu_traffic CPU Traffic配置 | 5 | 配置 CPU 流量限速后运行配置与统计查询可用；CPU 流量限速支持总量与分 reason 速率配置；CPU 流量限速支持总量、reason 速率与 class；CPU 流量统计显示 reason 计数与速率；非法 CPU reason 名称被拒绝 |
| 05-g_8031 G.8031配置 | 1 | G.8031 需要双设备环网拓扑，当前单机环境标记 Blocked |
| 06-g_8032 G.8032配置 | 1 | G.8032 需要双设备环网拓扑，当前单机环境标记 Blocked |
| 07-udld UDLD配置 | 3 | 接口使能 UDLD 并配置消息间隔后运行配置与状态查询正确；UDLD 支持全局使能与端口 aggressive 模式；UDLD 接口显示模式、链路状态与报文定时器 |
| 08-erps ERPS配置 | 3 | ERPS 需要双设备环网拓扑，当前单机环境标记 Blocked；ERPS 支持域创建、控制 VLAN 与定时器配置；ERPS 控制 VLAN 与 hello/fail 定时器配置生效 |
| 09-smart_link Smart-Link配置 | 5 | 配置 Smart-Link TCN 参数后运行配置包含对应条目；Smart-Link 组支持创建与状态查询；Smart-Link 支持主备端口与恢复时间配置；Smart-Link 配置受保护实例后可 group enable；Smart-Link 未配置受保护实例时 group enable 被拒绝 |
| 10-multi_link Multi-Link配置 | 5 | 配置 Multi-Link TCN 后运行配置包含对应条目；Multi-Link 组支持创建与增强参数查询；Multi-Link 支持按优先级绑定成员端口；Multi-Link 配置受保护实例后可 group enable；Multi-Link 非法成员优先级 5 被拒绝 |
| 11-monitor_link Monitor-Link配置 | 4 | 配置 Monitor-Link 上下行接口后 show monitor-link group 显示成员；Monitor-Link 支持 recover-time 配置；Monitor-Link 支持上下联端口并显示状态；非法 Monitor-Link 组号 17 被拒绝 |
| 12-vrrp VRRP配置 | 4 | 配置 VRRP 组后 show vrrp 显示虚拟 IP 与接口；同一三层接口支持两个 VRRP 虚拟路由器；VRRP 支持优先级与抢占延迟配置；VRRP 会话 3 支持虚拟地址与优先级 150 |
| 13-ip_sla IP-SLA配置 | 4 | 创建 IP SLA 监控条目后 show ip sla monitor 显示条目；IP SLA 支持描述信息与条目查询；IP SLA 支持 icmp-echo 参数配置与调度；非法 IP SLA 探测类型被拒绝 |
| 14-ip_bfd IP BFD配置 | 3 | 三层接口配置 BFD 参数后运行配置包含 bfd interval；BFD 支持在三层接口配置发送/接收间隔与检测倍数；BFD 静态配置与会话表可查询 |
| 15-track Track配置 | 5 | 创建 Track 接口链路状态对象后 show track 显示条目；Track 支持 BFD 会话状态监测；Track 支持接口 linkstate 跟踪并显示状态；Track 支持 RTR reachability 与 state 跟踪；Track RTR 引用不存在的 SLA 项被拒绝 |
| 16-varp VARP配置 | 3 | 配置 VARP 虚拟路由器 MAC 后运行配置包含对应条目；VARP 支持在三层接口配置虚拟路由器地址；IPv6 VARP 虚拟地址命令已由 COMMAND 手册定义，当前设备不支持，用例标记 Blocked |
| 17-udp_helper UDP Helper配置 | 4 | 使能 UDP Helper 后默认端口出现在运行配置中；UDP Helper 支持追加自定义目的端口；UDP Helper 支持在三层接口配置转发服务器；UDP Helper 服务器表显示转发统计字段 |

## 2. UG 功能点清单

### 16.2 EFM OAM配置  
- 配置启用EFM
- 配置远端环回
- 配置链路事件
- 配置发现对端触发紧急事件应对

### 16.3 CFM配置  
- 配置CC/LB/LT/AIS/DM
- 配置LCK
- 配置CSF
- 配置双端LM
- 配置单端LM
- 配置单端Test

### 16.6 G.8032配置  
- 单环配置
- 多环配置- 非虚拟通道
- 多环配置- 虚拟通道

### 16.8 ERPS配置  
- 配置ERPS 单环拓扑
- 配置ERPS 交叉环拓扑
- 配置ERPS 相切环拓扑
- 配置ERPS 多子环相交环组网
- 配置ERPS 多实例组网

### 16.9 Smart-Link配置  
- Smart-Link 经典配置

### 16.10 Multi-Link配置  
- Multi-Link 基本配置
- Multi-Link 增强配置

### 16.12 VRRP配置  
- 配置VRRP (一个虚拟路由器)
- 配置VRRP (两个虚拟路由器)
- 配置VRRP Circuit Failover
- 配置IPv6 VRRP（一个虚拟路由器）
- 配置IPv6 VRRP (两个虚拟路由器)
- 配置IPv6 VRRP Circuit Failover

### 16.13 IP-SLA配置  
- 配置VRF 接口的IP SLA
- 配置三层接口的IP SLA
- 配置静态路由出端口上的IP SLA

### 16.14 IP BFD配置  
- 配置BFD 单跳
- 配置BFD 多跳
- 配置BFD 延迟上报时间

### 16.15 Track配置  
- 配置track，监测interface 状态
- 配置track，监测ip sla 连通性
- 配置track，监测ip sla 状态
- 配置track, 监测bfd 状态bfd
- 配置VRRP 应用track
- 配置静态路由应用TRACK

## 3. 场景补全规则

- 每个功能点至少设计：基线配置、正向验证、反向/边界验证。
- 对影响转发的功能点增加流量测试；无法构造流量的补充观测型用例。
- 每个新增场景同步新增设计文档，并更新本文件与模块 README。

