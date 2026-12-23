# 08-bgp_address_family BGP 地址族与多协议

本目录存放 BGP 地址族与多协议 的用例设计文档，测试内容清单见 [BGP_TEST_LIST.md](../BGP_TEST_LIST.md)。

## 设计文档

| 类型 | 序号 | 标题 | 文档 |
| --- | --- | --- | --- |
| cli | 0010 | 配置 address-family ipv4/ipv6/vpnv4/l2vpn evpn 后设备应进入对应视图，退出后应返回路由视图 | [0010-IP_ROUTE-BGP_ADDRESS_FAMILY_CLI.md](cli/0010-IP_ROUTE-BGP_ADDRESS_FAMILY_CLI.md) |
| cli | 0020 | 在地址族视图执行 exit-address-family 后设备应返回路由视图 | [0020-IP_ROUTE-BGP_ADDRESS_FAMILY_CLI.md](cli/0020-IP_ROUTE-BGP_ADDRESS_FAMILY_CLI.md) |
| cli | 0030 | 配置 neighbor activate 后设备应写入运行配置，删除后应无残留 | [0030-IP_ROUTE-BGP_ADDRESS_FAMILY_CLI.md](cli/0030-IP_ROUTE-BGP_ADDRESS_FAMILY_CLI.md) |
| cli | 0040 | 执行 show ip bgp vpnv4 all 后设备应返回对应查询回显 | [0040-IP_ROUTE-BGP_ADDRESS_FAMILY_CLI.md](cli/0040-IP_ROUTE-BGP_ADDRESS_FAMILY_CLI.md) |
| cli | 0050 | 执行 show ip bgp vpnv4 rd 后设备应返回对应查询回显 | [0050-IP_ROUTE-BGP_ADDRESS_FAMILY_CLI.md](cli/0050-IP_ROUTE-BGP_ADDRESS_FAMILY_CLI.md) |
| cli | 0060 | 执行 show ip bgp vpnv4 vrf 后设备应返回对应查询回显 | [0060-IP_ROUTE-BGP_ADDRESS_FAMILY_CLI.md](cli/0060-IP_ROUTE-BGP_ADDRESS_FAMILY_CLI.md) |
| neg | 0010 | 配置 16 字符的 VRF 名时设备应拒绝且无残留 | [0010-IP_ROUTE-BGP_ADDRESS_FAMILY_NEG.md](neg/0010-IP_ROUTE-BGP_ADDRESS_FAMILY_NEG.md) |
| neg | 0020 | 配置 16 字符或格式非法的 RD 字符串时设备应拒绝 | [0020-IP_ROUTE-BGP_ADDRESS_FAMILY_NEG.md](neg/0020-IP_ROUTE-BGP_ADDRESS_FAMILY_NEG.md) |
| func | 0010 | 配置 IPv4、IPv6、VPNv4、EVPN 地址族后设备应接受配置并正确发布和学习 IPv4/IPv6 路由 | [0010-IP_ROUTE-BGP_ADDRESS_FAMILY_FUN.md](func/0010-IP_ROUTE-BGP_ADDRESS_FAMILY_FUN.md) |
| traffic | 0010 | 配置 EVPN/VXLAN 后 BGP 路由应引导测试仪流量完成转发 | [0010-IP_ROUTE-BGP_ADDRESS_FAMILY_TRAFFIC.md](traffic/0010-IP_ROUTE-BGP_ADDRESS_FAMILY_TRAFFIC.md) |
