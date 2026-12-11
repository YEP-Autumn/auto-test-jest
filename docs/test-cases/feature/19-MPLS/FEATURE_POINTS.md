# 19-MPLS MPLS 功能点与场景清单

- 参考：`docs/references/XXX_UG_md/19_MPLS配置指导.md`
- 说明：本文件列出 UG 二级子模块及其配置类功能点，并附当前已有用例；未列出的场景需继续补设计文档与用例。

## 1. 当前用例统计

> 19-MPLS 采用 `func/cli/neg/spec/traffic` 类型子目录布局；流量用例位于 `traffic/`，文件名不再加 `_TRAFFIC` 后缀。

| 二级子模块 | 当前用例数 | 主要场景 |
| --- | ---: | --- |
| 01-ldp LDP配置 | 3 | LDP 进程、接口 enable-ldp、端到端 LDP 会话 |
| 02-mpls_basic MPLS基础 | 81 | 静态 LSP、接口能力、VLAN 映射、AC VLAN 范围、BPDU AC、Stacking VLAN AC、负载分担 |
| 03-vpls VPLS配置 | 6 | VPLS 创建与转发、VLAN Interface VPLS、负向命令 |
| 04-vpws VPWS配置 | 4 | 静态 VPWS、LDP VPWS、VC 表项、负向/未覆盖场景 |
| 05-mpls_qos MPLS QoS配置 | 5 | LSP 模型、Pipe/Short Pipe、EXP 边界 |
| 06-l3vpn L3VPN配置 | 10 | VRF/RD/RT、BGP vpnv4、L3VPN PING、多跳、explicit-null、ARP 触发、VLAN 子接口、兼容命令能力 Blocked |
| 07-mpls_sr MPLS SR配置 | 1 | MPLS SR 静态邻接命令已由 COMMAND 手册定义，当前设备不支持，用例标记 Blocked |

### 1.1 02-mpls_basic 子功能分布

| 子功能 | 用例数 |
| --- | ---: |
| 01-mpls_lsp | 1 |
| 02-mpls_interface | 3 |
| 03-mpls_vlan_mapping | 12 |
| 04-mpls_ac_vlan_range | 10 |
| 05-mpls_bpdu_ac | 22 |
| 06-mpls_stacking_vlan_ac | 14 |
| 07-mpls_load_balance | 19 |

## 2. UG 功能点清单

### 19.1 LDP配置  
- 配置LDP

### 19.2 MPLS配置  
- 配置MPLS LSP

### 19.3 VPLS配置  
- 使用LDP 配置VPLS
- 配置静态VPLS
- 配置VPLS 静态MAC 地址

### 19.4 VPWS配置  
- 使用LDP 配置VPWS
- 配置静态VPWS
- 配置VPWS 透传二层协议报文

### 19.5 MPLS QoS配置  
- 配置MPLS QoS Uniform
- 配置MPLS QoS Pipe
- 配置MPLS QoS Short Pipe

### 19.7 MPLS SR配置  
- 配置静态MPLS SR
- 配置动态ISIS SR

## 3. 场景补全规则

- 每个功能点至少设计：基线配置、正向验证、反向/边界验证。
- 对影响转发的功能点增加流量测试；无法构造流量的补充观测型用例。
- 每个新增场景同步新增设计文档，并更新本文件与模块 README。

