# 04-IP_SERVICE IP业务 功能点与场景清单

- 参考：`docs/references/XXX_UG_md/04_IP_业务配置指导.md`
- 说明：本文件列出 UG 二级子模块及其配置类功能点，并附当前已有用例；未列出的场景需继续补设计文档与用例。

## 1. 当前用例统计

| 二级子模块 | 当前用例数 | 当前用例 |
| --- | --- | --- |
| 01-arp ARP配置 | 8 | 配置静态 ARP 表项后可在运行配置中查询并删除；ARP 超时与重试间隔在三层接口生效并显示默认值恢复；静态 ARP 表项在 show ip arp 中显示为 S 类型；非法静态 ARP 的组播 MAC、广播/组播 IP 与非法 MAC 被拒绝；ARP fake 支持全局与端口使能并在摘要中显示；免费 ARP 支持端口使能与发送间隔配置；… |
| 02-arp_proxy ARP代理配置 | 6 | 三层接口使能代理 ARP 后运行配置包含对应命令；三层接口支持普通 ARP 代理与本地 ARP 代理；VLANIF 接口支持 Proxy ARP 配置；关闭 Proxy ARP 后运行配置不再包含对应条目；VLANIF 接口支持本地 Proxy ARP 配置；全局免费 ARP 学习开关可关闭并重新使能 |
| 03-arp_host_route ARP主机路由配置 | 2 | 当前版本设备拒绝不支持的 ARP 主机路由命令；ARP Host Route 与 ARP Probe 命令不被当前版本支持 |
| 04-dhcp_client DHCP Client配置 | 3 | 接口使能 DHCP Client 后运行配置与客户端状态可查询；DHCP Client 支持主机名与 client-id 选项；DHCP 客户端可获取地址配置并查询当前状态 |
| 05-dhcp_relay DHCP Relay配置 | 3 | 配置 DHCP Relay 服务器组并在接口引用后可查询；DHCP Relay 支持 Option82 选项、策略与信任配置；DHCP Relay 支持服务器组与接口绑定查询 |
| 06-dhcp_server DHCP Server配置 | 3 | 配置 DHCP Server 地址池后 show dhcp server pool 显示地址范围；DHCP Server 支持排除地址并正确计算可用地址数；DHCP Server 地址池支持网段、DNS、域名与租期配置 |
| 07-dns DNS配置 | 4 | 配置 DNS 域名、域名服务器与静态主机后查询结果正确；DNS 支持配置多个服务器和多个静态主机并逐条删除；DNS 支持默认域名与多个域名服务器配置；删除 DNS 服务器后查询结果同步移除 |

## 2. UG 功能点清单

### 4.2 ARP代理配置  
- 配置普通ARP
- 配置本地ARP

### 4.3 ARP主机路由配置  
- 配置ARP 主机路由

### 4.6 DHCP Server配置  
- 配置DHCP server
- 配置有DHCP relay 的dhcp server

## 3. 场景补全规则

- 每个功能点至少设计：基线配置、正向验证、反向/边界验证。
- 对影响转发的功能点增加流量测试；无法构造流量的补充观测型用例。
- 每个新增场景同步新增设计文档，并更新本文件与模块 README。

