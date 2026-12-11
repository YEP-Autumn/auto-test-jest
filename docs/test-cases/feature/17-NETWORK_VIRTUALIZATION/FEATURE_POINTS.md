# 17-NETWORK_VIRTUALIZATION 网络虚拟化 功能点与场景清单

- 参考：`docs/references/XXX_UG_md/17_网络虚拟化配置指导.md`
- 说明：本文件列出 UG 二级子模块及其配置类功能点，并附当前已有用例；未列出的场景需继续补设计文档与用例。

## 1. 当前用例统计

| 二级子模块 | 当前用例数 | 当前用例 |
| --- | --- | --- |
| 01-vxlan VXLAN配置 | 7 | 配置 VXLAN VLAN 映射与远端 VTEP 后运行配置包含对应条目；VXLAN 支持 VNI 关闭水平分割；VXLAN Overlay 支持配置多个远端 VTEP；VXLAN 拒绝非法 VNI 取值 0；Overlay 源地址、VXLAN 端口与远端 VTEP 可查询；非法 VXLAN 目的端口与远端 VTEP 地址被拒绝；… |
| 02-nvgre NVGRE配置 | 3 | 配置 NVGRE 远端 VTEP 后运行配置包含对应条目；NVGRE 远端 VTEP 在 show overlay remote-vtep 显示类型；非法 overlay 隧道类型 foo 被拒绝 |
| 03-geneve GENEVE配置 | 3 | 配置 GENEVE 远端 VTEP 后运行配置包含对应条目；GENEVE 远端 VTEP 在 show overlay remote-vtep 显示类型；GENEVE 非法远端地址被拒绝 |
| 04-overlay Overlay配置 | 3 | 配置 Overlay 源地址与 VXLAN 目的端口后运行配置包含对应条目；Overlay 支持源地址与 VXLAN UDP 目的端口配置；Overlay 非法源地址与非法端口被拒绝 |
| 05-ovsdb OVSDB配置 | 2 | OVSDB enable 命令已由 COMMAND 手册定义，当前设备不支持，用例标记 Blocked；OVSDB 非法子命令被拒绝 |
| 06-evpn EVPN配置 | 7 | 测试 bgp evpn vxlan loopback ping功能, 模拟两台PC分别通过普通路由和vxlan隧道测试连通性；测试 bgp evpn vxlan loopback ping功能, 两台交换机使用loopback接口通过vxlan隧道互通；测试 bgp evpn vxlan loopback ping功能, L2集中式网关下设备通过vxlan隧道互通；通过BGP EVPN 发布 分布式vxlan三层网关的ARP表项；通过BGP EVPN 发布 分布式vxlan三层网关的ARP表项到VRF中；EVPN 支持为已映射 VNI 创建实例；… |

## 2. UG 功能点清单

### 17.1 VXLAN配置  
- 配置vxlan
- 配置vxlan 分布式路由
- 配置vxlan 分布式路由的EBGP EVPN 方式
- 配置vxlan 分布式路由的IBGP EVPN 方式
- 基于IPv6 网络配置vxlan
- 基于IPv6 配置vxlan 分布式路由
- 集中式VXLAN 网关配置示例

### 17.2 NVGRE配置  
- 配置NVGRE
- NVGRE 分布式路由配置
- 基于IPv6 网络配置NvGRE
- 基于IPv6 配置NvGRE 分布式路由

### 17.3 GENEVE配置  
- 配置GENEVE
- 配置GENEVE 分布式路由
- 基于IPv6 网络配置GENEVE
- 基于IPv6 配置GENEVE 分布式路由

### 17.4 Overlay配置  
- Overlay 支持多上联配置
- OVERLAY 关闭水平分割配置

### 17.6 EVPN配置  
- 路由反射器在BGP EVPN 组网中的应用

## 3. 场景补全规则

- 每个功能点至少设计：基线配置、正向验证、反向/边界验证。
- 对影响转发的功能点增加流量测试；无法构造流量的补充观测型用例。
- 每个新增场景同步新增设计文档，并更新本文件与模块 README。

