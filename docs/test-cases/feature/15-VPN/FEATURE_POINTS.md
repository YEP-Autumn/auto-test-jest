# 15-VPN VPN 功能点与场景清单

- 参考：`docs/references/XXX_UG_md/15_VPN配置指导.md`
- 说明：本文件列出 UG 二级子模块及其配置类功能点，并附当前已有用例；未列出的场景需继续补设计文档与用例。

## 1. 当前用例统计

| 二级子模块 | 当前用例数 | 当前用例 |
| --- | --- | --- |
| 01-vrf VRF配置 | 9 | 创建 VRF 并配置 RD 与 route-target 后 show ip vrf 可查询；VRF 支持绑定三层接口并查询接口列表；VRF 可绑定三层接口并在 show ip vrf 中显示；VRF 内支持配置 IPv4 静态路由；非法 VRF RD 被拒绝；删除 VRF 后 show ip vrf 不再包含该实例；… |
| 02-ipv4_over_ipv4_gre_tunnel IPv4 over IPv4 GRE隧道配置 | 7 | 配置 GRE 隧道后 show interface tunnel1 显示 UP 与 GRE 封装；GRE 隧道支持 GRE key、DSCP 与 keepalive 配置；GRE 隧道支持 DSCP 与隧道静态路由；非法 GRE 目的地址与非法 GRE key 0 被拒绝；GRE 隧道接口显示 key、keepalive 与收发计数；GRE key 超出 32 位上限被拒绝；… |
| 03-ipv4_erspan_tunnel IPv4 ERSPAN隧道配置 | 8 | 配置 ERSPAN 隧道后 show interface tunnel0 显示 erspan 封装与源地址；ERSPAN 支持多目的地址 ECMP 模式；ERSPAN 隧道支持 DSCP 与 GRE key 配置；非法 ERSPAN 目的地址被拒绝；ERSPAN 隧道显示源/目的地址与收发计数；ERSPAN ECMP 模式支持多个目的地址；… |

## 2. UG 功能点清单

### 15.3 IPv4 ERSPAN隧道配置  
- 配置ERSPAN 单目的地址模式
- 配置ERSPAN 多目的地址模式

## 3. 场景补全规则

- 每个功能点至少设计：基线配置、正向验证、反向/边界验证。
- 对影响转发的功能点增加流量测试；无法构造流量的补充观测型用例。
- 每个新增场景同步新增设计文档，并更新本文件与模块 README。

