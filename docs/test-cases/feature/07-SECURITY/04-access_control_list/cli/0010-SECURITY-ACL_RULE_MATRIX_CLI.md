# ACL CLI 满参数 rule 字段矩阵

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：ACL CLI 满参数 rule 字段矩阵
- 所属特性 / 分组：`07-SECURITY` / `04-access_control_list`
- 级别：P1
- 类型：CLI

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default` 或 `mpls`；其中 MPLS ACL 两个子用例（0010.5、0010.6）仅在 `mpls` profile 下执行 |
| 软件版本 | 支持本用例特性的软件版本，且接受 4.1 中全部命令 |
| License | 支持 ACL 配置命令 |
| 端口数量 | 无（单设备 CLI 配置与回显校验） |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

单设备 CLI 用例，无需额外拓扑；设备通过管理网或带内口登录。

## 3. 预置条件

### 3.1 初始状态

- 初始状态：设备接口处于默认二层状态；VLAN、VRF、协议进程、静态路由和隧道为空；设备中不存在 `TC_TR_MAX`、`TC_IP_PLAIN`、`TC_IP_BASIC`、`TC_MAC`、`TC_MAC_BASIC`、`TC_MPLS`、`TC_MPLS_EXT`、`TC_ARP`、`TC_CP`、`TC_UDF` 等本用例使用的对象；设备可通过管理网或带内口登录并进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

各子用例的完整配置如下，子用例 0010.5 与 0010.6 仅在 `mpls` profile 下执行：

**子用例 0010.1：IPv4 ACL（普通）满参数 rule 组合**

DUTA：

```text
configure terminal
time-range TC_TR_MAX
periodic 08:00 daily to 18:00
end
configure terminal
ip access-list TC_IP_PLAIN
10 deny tcp any any
20 permit tcp host 10.1.1.1 src-port range 1024 2048 10.2.2.0 0.0.0.255 dst-port eq 80 established ip-precedence 5 ecn 1 non-fragment routed-packet options packet-length range 64 1500 time-range TC_TR_MAX
30 permit tcp 10.0.0.0 0.0.0.255 src-port gt 1024 any dst-port lt 1024 match-all ack syn dscp 10 ecn 2 first-fragment routed-packet options packet-length eq 500 time-range TC_TR_MAX
40 permit tcp 10.3.0.0 0.0.0.255 src-port eq 53 any dst-port range 1024 2048 ip-precedence 7 small-fragment
50 deny udp 192.168.0.0 0.0.255.255 src-port range 1 100 any dst-port range 1 65535 ip-precedence 7 small-fragment
60 permit udp any src-port eq 53 any dst-port range 53 53 dscp 12 ecn 3 non-or-first-fragment options packet-length gt 100 time-range TC_TR_MAX
70 permit icmp any any icmp-type 8 icmp-code 0 ip-precedence 5 ecn 1 non-first-fragment time-range TC_TR_MAX
80 deny icmp 10.1.1.0 0.0.0.255 any icmp-type 3 ip-precedence 3 options
90 permit igmp any any host-query ip-precedence 5 ecn 0 options packet-length lt 100 time-range TC_TR_MAX
100 deny igmp 10.2.0.0 0.0.0.255 any ip-precedence 4 ecn 1
110 permit gre any any key 1 mask 0xffff ip-precedence 5 ecn 1 non-fragment routed-packet options time-range TC_TR_MAX
120 deny nvgre any any vsid 100 mask 0xffffff ip-precedence 5 ecn 2 routed-packet
130 permit 50 any any dscp 20 ecn 1 non-fragment routed-packet options time-range TC_TR_MAX
140 deny 89 10.0.0.0 0.0.0.255 10.1.0.0 0.0.255.255 ip-precedence 5 ecn 1
150 permit any 10.0.0.0 0.0.0.255 any ip-precedence 5 ecn 0 non-fragment routed-packet options time-range TC_TR_MAX
160 deny any 10.5.0.0 0.0.0.255 any dscp 63 ecn 3 first-fragment routed-packet options
end
```

**子用例 0010.2：IPv4 ACL basic 满参数 rule 组合**

DUTA：

```text
configure terminal
time-range TC_TR_MAX
periodic 08:00 daily to 18:00
end
configure terminal
ip access-list TC_IP_BASIC basic
1 permit tcp any src-port eq 1024 any dst-port eq 80 dscp 10 ecn 1 time-range TC_TR_MAX
2 permit udp host 10.1.1.1 src-port eq 53 host 10.2.2.2 dst-port eq 53 dscp 5 ecn 2 time-range TC_TR_MAX
3 permit any 10.0.0.0 0.0.0.255 any dscp 10 ecn 1 time-range TC_TR_MAX
4 deny tcp 10.0.0.0 0.0.0.255 src-port eq 80 any dst-port eq 80 dscp 3 ecn 3
5 deny udp 10.9.0.0 0.0.0.255 src-port eq 80 any dst-port eq 80 dscp 1 ecn 0
end
```

**子用例 0010.3：MAC ACL 满参数 rule 组合**

DUTA：

```text
configure terminal
time-range TC_TR_MAX
periodic 08:00 daily to 18:00
end
configure terminal
mac access-list TC_MAC
10 permit src-mac host 0011.2233.4455 dest-mac 0011.2233.4466 0000.0000.ffff vlan 100 cos 5 inner-vlan 200 inner-cos 6 protocol arp arp-op-code 1 time-range TC_TR_MAX
20 deny src-mac 0011.2233.4455 0000.0000.ffff dest-mac any vlan 100 cos 5 inner-vlan 200 inner-cos 6 protocol rarp time-range TC_TR_MAX
30 permit src-mac any dest-mac any untag-vlan protocol arp time-range TC_TR_MAX
40 permit src-mac any dest-mac any vlan 100 cos 5 inner-vlan 200 inner-cos 6
50 deny src-mac any dest-mac any vlan 200 cos 2
60 permit src-mac any inner-vlan 200 inner-cos 6
70 deny src-mac any
end
```

**子用例 0010.4：MAC ACL basic 满参数 rule 组合**

DUTA：

```text
configure terminal
time-range TC_TR_MAX
periodic 08:00 daily to 18:00
end
configure terminal
mac access-list TC_MAC_BASIC basic
1 permit src-mac host 0011.2233.4455 dest-mac 0011.2233.4466 0000.0000.ffff vlan 100 cos 5 protocol arp time-range TC_TR_MAX
2 deny src-mac any dest-mac any untag-vlan protocol rarp time-range TC_TR_MAX
3 permit src-mac any dest-mac any protocol arp time-range TC_TR_MAX
4 deny src-mac any dest-mac any vlan 10 cos 3 time-range TC_TR_MAX
end
```

**子用例 0010.5：MPLS ACL 满参数 rule 组合**

DUTA：

```text
configure terminal
time-range TC_TR_MAX
periodic 08:00 daily to 18:00
end
configure terminal
mpls access-list TC_MPLS
10 permit topmost-label 100 exp 5 ttl 10 next-label 200 exp 3 ttl 8 next-label 300 exp 2 ttl 4 stack-bottom time-range TC_TR_MAX
20 deny topmost-label any exp 0 ttl 255
30 permit topmost-label 500 exp 1 ttl 20
40 deny topmost-label any stack-bottom
end
```

**子用例 0010.6：MPLS ACL extend 满参数 rule 组合**

DUTA：

```text
configure terminal
time-range TC_TR_MAX
periodic 08:00 daily to 18:00
end
configure terminal
mpls access-list TC_MPLS_EXT extend
10 permit topmost-label 100 exp 5 ttl 10 next-label 200 exp 3 ttl 8 next-label 300 exp 2 ttl 4 stack-bottom time-range TC_TR_MAX
20 permit src-mac host 0011.2233.4455 dest-mac host 0011.2233.4466 vlan 10 cos 3 inner-vlan 20 inner-cos 4 time-range TC_TR_MAX
30 deny src-mac any dest-mac any vlan 10 cos 3
end
```

**子用例 0010.7：ARP ACL 满参数 rule 组合**

DUTA：

```text
configure terminal
arp access-list TC_ARP
10 permit request ip host 192.168.1.1 mac 0011.2233.4455 0000.0000.ffff
20 deny response ip 10.0.0.0 0.0.0.255 mac any
30 permit ip any mac any
40 deny ip 10.9.0.0 0.0.0.255 mac host 0011.2233.4466
end
```

**子用例 0010.8：control-plane ACL 满参数 exception 组合**

DUTA：

```text
configure terminal
time-range TC_TR_MAX
periodic 08:00 daily to 18:00
end
configure terminal
control-plane access-list TC_CP
10 permit exception any
20 deny exception ipda untag-vlan
30 permit exception ipda vlan 10 cos 3
40 permit exception ipda untag-vlan ipv4 any any any time-range TC_TR_MAX
50 permit exception ipda vlan 100 cos 5 ipv4 icmp any any icmp-type 8 icmp-code 0 time-range TC_TR_MAX
60 permit exception ipda vlan 100 cos 5 ipv4 udp any any src-port eq 80 dst-port eq 80 time-range TC_TR_MAX
70 permit exception ipda vlan 100 cos 5 ipv4 gre any any time-range TC_TR_MAX
80 permit exception ipda untag-vlan ipv6 any any any time-range TC_TR_MAX
90 permit exception ipda untag-vlan ipv6 udp any any src-port eq 80 dst-port eq 80 time-range TC_TR_MAX
100 permit exception tcp vlan 100 cos 5 ipv4 tcp 10.0.0.0 0.0.0.255 any src-port eq 80 dst-port eq 80 time-range TC_TR_MAX
110 permit exception fwd-to-cpu vlan 100 cos 5 ipv4 tcp any any src-port eq 80 dst-port eq 80 time-range TC_TR_MAX
120 permit exception slow-protocol efm time-range TC_TR_MAX
130 permit exception slow-protocol lacp time-range TC_TR_MAX
140 permit exception slow-protocol sub-type 1 time-range TC_TR_MAX
150 permit exception dhcp time-range TC_TR_MAX
160 permit exception dhcp dhcp 10.0.0.0 0.0.0.255 any client time-range TC_TR_MAX
170 permit exception dhcp dhcpv6 any any reply time-range TC_TR_MAX
180 permit exception rip time-range TC_TR_MAX
190 permit exception rip rip 10.0.0.0 0.0.0.255 any time-range TC_TR_MAX
200 permit exception rip ripng any any time-range TC_TR_MAX
210 permit exception ospf ospfv2 any any time-range TC_TR_MAX
220 permit exception ospf ospfv3 any any time-range TC_TR_MAX
230 permit exception pim pim any any time-range TC_TR_MAX
240 permit exception pim pimv6 any any time-range TC_TR_MAX
250 permit exception bgp bgp any any time-range TC_TR_MAX
260 permit exception bgp bgp4plus any any time-range TC_TR_MAX
270 permit exception vrrp vrrp any any time-range TC_TR_MAX
280 permit exception vrrp vrrp6 any any time-range TC_TR_MAX
290 permit exception arp vlan 100 cos 5 arp-op-code 1 sender-ip host 192.168.1.1 time-range TC_TR_MAX
300 permit exception arp untag-vlan garp time-range TC_TR_MAX
310 permit exception arp untag-vlan arp-reply time-range TC_TR_MAX
320 permit exception arp untag-vlan rarp-request time-range TC_TR_MAX
330 permit exception igmp vlan 100 cos 5 igmp 10.0.0.0 0.0.0.255 any host-query time-range TC_TR_MAX
340 permit exception igmp untag-vlan igmp any any igmp-type 1 time-range TC_TR_MAX
350 permit exception igmp untag-vlan mld any any mld-query time-range TC_TR_MAX
360 permit exception bpdu time-range TC_TR_MAX
370 permit exception ldp time-range TC_TR_MAX
380 permit exception ptp time-range TC_TR_MAX
390 permit exception rsvp time-range TC_TR_MAX
400 permit exception icmp-redirect time-range TC_TR_MAX
410 permit exception mcast-rpf-fail time-range TC_TR_MAX
420 permit exception macsa-mismatch time-range TC_TR_MAX
430 permit exception vlan-security-discard time-range TC_TR_MAX
440 permit exception port-security-discard time-range TC_TR_MAX
450 permit exception ip-option time-range TC_TR_MAX
460 permit exception udld time-range TC_TR_MAX
470 permit exception dot1x-mac-bypass time-range TC_TR_MAX
480 permit exception l2protocol-tunnel time-range TC_TR_MAX
end
```

**子用例 0010.9：user-define（UDF）ACL 满参数 rule 组合**

DUTA：

```text
configure terminal
time-range TC_TR_MAX
periodic 08:00 daily to 18:00
end
configure terminal
user-define access-list TC_UDF
10 permit l2-head 0x0800 0xffff 12 time-range TC_TR_MAX
20 deny ipv4-head 0x4500 0xffff 0 time-range TC_TR_MAX
30 permit l4-head 0x0050 0xffff 0 time-range TC_TR_MAX
40 deny l2-head 0x0806 0xffff 12
50 permit l2-head 0x0800 0xffff 12 ipv4-head 0x4500 0xffff 0 time-range TC_TR_MAX
60 permit l2-head 0x0800 0xffff 12 ipv4-head 0x4500 0xffff 0 l4-head 0x0050 0xffff 0 time-range TC_TR_MAX
70 deny l2-head 0x0000 0xffff 0 ipv4-head 0x0000 0xffff 0
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 子用例 0010.1 下发配置 | DUTA：按 4.1 子用例 0010.1 下发完整 ACL 与 time-range 配置（共 23 条命令） | 所有配置命令均被接受，无错误回显 |
| 观测 | 子用例 0010.1 查询运行配置 | DUTA：`show running-config` | 回显同时包含 ACL 名称行及全部 16 条 rule 期望内容（共 17 项期望内容），字段与设备规范化结果一致 |
| 清理 | 子用例 0010.1 删除本子用例对象 | DUTA：按第 5 章清理子用例 0010.1 的对象 | 清理命令均执行成功，无本用例残留对象 |
| 基线 | 子用例 0010.2 下发配置 | DUTA：按 4.1 子用例 0010.2 下发完整 ACL 与 time-range 配置（共 12 条命令） | 所有配置命令均被接受，无错误回显 |
| 观测 | 子用例 0010.2 查询运行配置 | DUTA：`show running-config` | 回显同时包含 ACL 名称行及全部 5 条 rule 期望内容（共 6 项期望内容），字段与设备规范化结果一致 |
| 清理 | 子用例 0010.2 删除本子用例对象 | DUTA：按第 5 章清理子用例 0010.2 的对象 | 清理命令均执行成功，无本用例残留对象 |
| 基线 | 子用例 0010.3 下发配置 | DUTA：按 4.1 子用例 0010.3 下发完整 ACL 与 time-range 配置（共 14 条命令） | 所有配置命令均被接受，无错误回显 |
| 观测 | 子用例 0010.3 查询运行配置 | DUTA：`show running-config` | 回显同时包含 ACL 名称行及全部 7 条 rule 期望内容（共 8 项期望内容），字段与设备规范化结果一致 |
| 清理 | 子用例 0010.3 删除本子用例对象 | DUTA：按第 5 章清理子用例 0010.3 的对象 | 清理命令均执行成功，无本用例残留对象 |
| 基线 | 子用例 0010.4 下发配置 | DUTA：按 4.1 子用例 0010.4 下发完整 ACL 与 time-range 配置（共 11 条命令） | 所有配置命令均被接受，无错误回显 |
| 观测 | 子用例 0010.4 查询运行配置 | DUTA：`show running-config` | 回显同时包含 ACL 名称行及全部 4 条 rule 期望内容（共 5 项期望内容），字段与设备规范化结果一致 |
| 清理 | 子用例 0010.4 删除本子用例对象 | DUTA：按第 5 章清理子用例 0010.4 的对象 | 清理命令均执行成功，无本用例残留对象 |
| 基线 | 子用例 0010.5 下发配置 | DUTA：按 4.1 子用例 0010.5 下发完整 ACL 与 time-range 配置（共 11 条命令） | 所有配置命令均被接受，无错误回显 |
| 观测 | 子用例 0010.5 查询运行配置 | DUTA：`show running-config` | 回显同时包含 ACL 名称行及全部 4 条 rule 期望内容（共 5 项期望内容），字段与设备规范化结果一致 |
| 清理 | 子用例 0010.5 删除本子用例对象 | DUTA：按第 5 章清理子用例 0010.5 的对象 | 清理命令均执行成功，无本用例残留对象 |
| 基线 | 子用例 0010.6 下发配置 | DUTA：按 4.1 子用例 0010.6 下发完整 ACL 与 time-range 配置（共 10 条命令） | 所有配置命令均被接受，无错误回显 |
| 观测 | 子用例 0010.6 查询运行配置 | DUTA：`show running-config` | 回显同时包含 ACL 名称行及全部 3 条 rule 期望内容（共 4 项期望内容），字段与设备规范化结果一致 |
| 清理 | 子用例 0010.6 删除本子用例对象 | DUTA：按第 5 章清理子用例 0010.6 的对象 | 清理命令均执行成功，无本用例残留对象 |
| 基线 | 子用例 0010.7 下发配置 | DUTA：按 4.1 子用例 0010.7 下发完整 ACL 与 time-range 配置（共 7 条命令） | 所有配置命令均被接受，无错误回显 |
| 观测 | 子用例 0010.7 查询运行配置 | DUTA：`show running-config` | 回显同时包含 ACL 名称行及全部 4 条 rule 期望内容（共 5 项期望内容），字段与设备规范化结果一致 |
| 清理 | 子用例 0010.7 删除本子用例对象 | DUTA：按第 5 章清理子用例 0010.7 的对象 | 清理命令均执行成功，无本用例残留对象 |
| 基线 | 子用例 0010.8 下发配置 | DUTA：按 4.1 子用例 0010.8 下发完整 ACL 与 time-range 配置（共 55 条命令） | 所有配置命令均被接受，无错误回显 |
| 观测 | 子用例 0010.8 查询运行配置 | DUTA：`show running-config` | 回显同时包含 ACL 名称行及全部 48 条 rule 期望内容（共 49 项期望内容），字段与设备规范化结果一致 |
| 清理 | 子用例 0010.8 删除本子用例对象 | DUTA：按第 5 章清理子用例 0010.8 的对象 | 清理命令均执行成功，无本用例残留对象 |
| 基线 | 子用例 0010.9 下发配置 | DUTA：按 4.1 子用例 0010.9 下发完整 ACL 与 time-range 配置（共 14 条命令） | 所有配置命令均被接受，无错误回显 |
| 观测 | 子用例 0010.9 查询运行配置 | DUTA：`show running-config` | 回显同时包含 ACL 名称行及全部 7 条 rule 期望内容（共 8 项期望内容），字段与设备规范化结果一致 |
| 清理 | 子用例 0010.9 删除本子用例对象 | DUTA：按第 5 章清理子用例 0010.9 的对象 | 清理命令均执行成功，无本用例残留对象 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 表项面 | DUTA：`show running-config`（子用例 0010.1：IPv4 ACL（普通）满参数 rule 组合） | 回显同时包含 ACL 名称行及全部 16 条 rule（共 17 项期望内容）：`ip access-list TC_IP_PLAIN`；`20 permit tcp host 10.1.1.1 src-port range 1024 2048 10.2.2.0 0.0.0.255 dst-port eq 80 established ip-precedence 5 ecn 1 non-fragment routed-packet options packet-length range 64 1500 time-range TC_TR_MAX`；`30 permit tcp 10.0.0.0 0.0.0.255 src-port gt 1024 any dst-port lt 1024 match-all ack syn dscp 10 ecn 2 first-fragment routed-packet options packet-length eq 500 time-range TC_TR_MAX`；`60 permit udp any src-port eq 53 any dst-port range 53 53 dscp 12 ecn 3 non-or-first-fragment options packet-length gt 100 time-range TC_TR_MAX`；`90 permit igmp any any host-query ip-precedence 5 ecn 0 options packet-length lt 100 time-range TC_TR_MAX`；`110 permit gre any any key 1 mask 0x0000ffff ip-precedence 5 ecn 1 non-fragment routed-packet options time-range TC_TR_MAX`；`10 deny tcp any any`；`40 permit tcp 10.3.0.0 0.0.0.255 src-port eq 53 any dst-port range 1024 2048 ip-precedence 7 small-fragment`；`50 deny udp 192.168.0.0 0.0.255.255 src-port range 1 100 any dst-port range 1 65535 ip-precedence 7 small-fragment`；`70 permit icmp any any icmp-type 8 icmp-code 0 ip-precedence 5 ecn 1 non-first-fragment time-range TC_TR_MAX`；`80 deny icmp 10.1.1.0 0.0.0.255 any icmp-type 3 ip-precedence 3 options`；`100 deny igmp 10.2.0.0 0.0.0.255 any ip-precedence 4 ecn 1`；`120 deny nvgre any any vsid 100 mask 0xffffff ip-precedence 5 ecn 2 routed-packet`；`130 permit 50 any any dscp 20 ecn 1 non-fragment routed-packet options time-range TC_TR_MAX`；`140 deny 89 10.0.0.0 0.0.0.255 10.1.0.0 0.0.255.255 ip-precedence 5 ecn 1`；`150 permit any 10.0.0.0 0.0.0.255 any ip-precedence 5 ecn 0 non-fragment routed-packet options time-range TC_TR_MAX`；`160 deny any 10.5.0.0 0.0.0.255 any dscp 63 ecn 3 first-fragment routed-packet options` |
| 表项面 | DUTA：`show running-config`（子用例 0010.2：IPv4 ACL basic 满参数 rule 组合） | 回显同时包含 ACL 名称行及全部 5 条 rule（共 6 项期望内容）：`ip access-list TC_IP_BASIC basic`；`1 permit tcp any src-port eq 1024 any dst-port eq 80 dscp 10 ecn 1 time-range TC_TR_MAX`；`2 permit udp host 10.1.1.1 src-port eq 53 host 10.2.2.2 dst-port eq 53 dscp 5 ecn 2 time-range TC_TR_MAX`；`5 deny udp 10.9.0.0 0.0.0.255 src-port eq 80 any dst-port eq 80 dscp 1 ecn 0`；`3 permit any 10.0.0.0 0.0.0.255 any dscp 10 ecn 1 time-range TC_TR_MAX`；`4 deny tcp 10.0.0.0 0.0.0.255 src-port eq 80 any dst-port eq 80 dscp 3 ecn 3` |
| 表项面 | DUTA：`show running-config`（子用例 0010.3：MAC ACL 满参数 rule 组合） | 回显同时包含 ACL 名称行及全部 7 条 rule（共 8 项期望内容）：`mac access-list TC_MAC`；`10 permit src-mac host 0011.2233.4455 dest-mac 0011.2233.0000 0000.0000.ffff vlan 100 cos 5 inner-vlan 200 inner-cos 6 protocol arp arp-op-code 1 time-range TC_TR_MAX`；`30 permit src-mac any dest-mac any untag-vlan protocol arp time-range TC_TR_MAX`；`50 deny src-mac any dest-mac any vlan 200 cos 2`；`20 deny src-mac 0011.2233.0000 0000.0000.ffff dest-mac any vlan 100 cos 5 inner-vlan 200 inner-cos 6 protocol rarp time-range TC_TR_MAX`；`40 permit src-mac any dest-mac any vlan 100 cos 5 inner-vlan 200 inner-cos 6`；`60 permit src-mac any dest-mac any inner-vlan 200 inner-cos 6`；`70 deny src-mac any dest-mac any` |
| 表项面 | DUTA：`show running-config`（子用例 0010.4：MAC ACL basic 满参数 rule 组合） | 回显同时包含 ACL 名称行及全部 4 条 rule（共 5 项期望内容）：`mac access-list TC_MAC_BASIC basic`；`1 permit src-mac host 0011.2233.4455 dest-mac 0011.2233.0000 0000.0000.ffff vlan 100 cos 5 protocol arp time-range TC_TR_MAX`；`2 deny src-mac any dest-mac any untag-vlan protocol rarp time-range TC_TR_MAX`；`4 deny src-mac any dest-mac any vlan 10 cos 3 time-range TC_TR_MAX`；`3 permit src-mac any dest-mac any protocol arp time-range TC_TR_MAX` |
| 表项面 | DUTA：`show running-config`（子用例 0010.5：MPLS ACL 满参数 rule 组合） | 回显同时包含 ACL 名称行及全部 4 条 rule（共 5 项期望内容）：`mpls access-list TC_MPLS`；`10 permit topmost-label 100 exp 5 ttl 10 next-label 200 exp 3 ttl 8 next-label 300 exp 2 ttl 4 stack-bottom time-range TC_TR_MAX`；`20 deny topmost-label any exp 0 ttl 255`；`40 deny topmost-label any stack-bottom`；`30 permit topmost-label 500 exp 1 ttl 20` |
| 表项面 | DUTA：`show running-config`（子用例 0010.6：MPLS ACL extend 满参数 rule 组合） | 回显同时包含 ACL 名称行及全部 3 条 rule（共 4 项期望内容）：`mpls access-list TC_MPLS_EXT extend`；`10 permit topmost-label 100 exp 5 ttl 10 next-label 200 exp 3 ttl 8 next-label 300 exp 2 ttl 4 stack-bottom time-range TC_TR_MAX`；`20 permit src-mac host 0011.2233.4455 dest-mac host 0011.2233.4466 vlan 10 cos 3 inner-vlan 20 inner-cos 4 time-range TC_TR_MAX`；`30 deny src-mac any dest-mac any vlan 10 cos 3` |
| 表项面 | DUTA：`show running-config`（子用例 0010.7：ARP ACL 满参数 rule 组合） | 回显同时包含 ACL 名称行及全部 4 条 rule（共 5 项期望内容）：`arp access-list TC_ARP`；`10 permit request ip host 192.168.1.1 mac 0011.2233.4455 0000.0000.ffff`；`20 deny response ip 10.0.0.0 0.0.0.255 mac any`；`40 deny ip 10.9.0.0 0.0.0.255 mac host 0011.2233.4466`；`30 permit ip any mac any` |
| 表项面 | DUTA：`show running-config`（子用例 0010.8：control-plane ACL 满参数 exception 组合） | 回显同时包含 ACL 名称行及全部 48 条 rule（共 49 项期望内容）：`control-plane access-list TC_CP`；`40 permit exception ipda untag-vlan ipv4 any any any time-range TC_TR_MAX`；`60 permit exception ipda vlan 100 cos 5 ipv4 udp any any src-port eq 80 dst-port eq 80 time-range TC_TR_MAX`；`160 permit exception dhcp dhcp 10.0.0.0 0.0.0.255 any client time-range TC_TR_MAX`；`280 permit exception vrrp vrrp6 any any time-range TC_TR_MAX`；`480 permit exception l2protocol-tunnel time-range TC_TR_MAX`；`10 permit exception any`；`20 deny exception ipda untag-vlan`；`30 permit exception ipda vlan 10 cos 3`；`50 permit exception ipda vlan 100 cos 5 ipv4 icmp any any icmp-type 8 icmp-code 0 time-range TC_TR_MAX`；`70 permit exception ipda vlan 100 cos 5 ipv4 gre any any time-range TC_TR_MAX`；`80 permit exception ipda untag-vlan ipv6 any any any time-range TC_TR_MAX`；`90 permit exception ipda untag-vlan ipv6 udp any any src-port eq 80 dst-port eq 80 time-range TC_TR_MAX`；`100 permit exception tcp vlan 100 cos 5 ipv4 tcp 10.0.0.0 0.0.0.255 any src-port eq 80 dst-port eq 80 time-range TC_TR_MAX`；`110 permit exception fwd-to-cpu vlan 100 cos 5 ipv4 tcp any any src-port eq 80 dst-port eq 80 time-range TC_TR_MAX`；`120 permit exception slow-protocol efm time-range TC_TR_MAX`；`130 permit exception slow-protocol lacp time-range TC_TR_MAX`；`140 permit exception slow-protocol sub-type 1 time-range TC_TR_MAX`；`150 permit exception dhcp time-range TC_TR_MAX`；`170 permit exception dhcp dhcpv6 any any reply time-range TC_TR_MAX`；`180 permit exception rip time-range TC_TR_MAX`；`190 permit exception rip rip 10.0.0.0 0.0.0.255 any time-range TC_TR_MAX`；`200 permit exception rip ripng any any time-range TC_TR_MAX`；`210 permit exception ospf ospfv2 any any time-range TC_TR_MAX`；`220 permit exception ospf ospfv3 any any time-range TC_TR_MAX`；`230 permit exception pim pim any any time-range TC_TR_MAX`；`240 permit exception pim pimv6 any any time-range TC_TR_MAX`；`250 permit exception bgp bgp any any time-range TC_TR_MAX`；`260 permit exception bgp bgp4plus any any time-range TC_TR_MAX`；`270 permit exception vrrp vrrp any any time-range TC_TR_MAX`；`290 permit exception arp vlan 100 cos 5 arp-op-code 1 sender-ip host 192.168.1.1 time-range TC_TR_MAX`；`300 permit exception arp untag-vlan garp time-range TC_TR_MAX`；`310 permit exception arp untag-vlan arp-reply time-range TC_TR_MAX`；`320 permit exception arp untag-vlan rarp-request time-range TC_TR_MAX`；`330 permit exception igmp vlan 100 cos 5 igmp 10.0.0.0 0.0.0.255 any host-query time-range TC_TR_MAX`；`340 permit exception igmp untag-vlan igmp any any igmp-type 1 time-range TC_TR_MAX`；`350 permit exception igmp untag-vlan mld any any mld-query time-range TC_TR_MAX`；`360 permit exception bpdu time-range TC_TR_MAX`；`370 permit exception ldp time-range TC_TR_MAX`；`380 permit exception ptp time-range TC_TR_MAX`；`390 permit exception rsvp time-range TC_TR_MAX`；`400 permit exception icmp-redirect time-range TC_TR_MAX`；`410 permit exception mcast-rpf-fail time-range TC_TR_MAX`；`420 permit exception macsa-mismatch time-range TC_TR_MAX`；`430 permit exception vlan-security-discard time-range TC_TR_MAX`；`440 permit exception port-security-discard time-range TC_TR_MAX`；`450 permit exception ip-option time-range TC_TR_MAX`；`460 permit exception udld time-range TC_TR_MAX`；`470 permit exception dot1x-mac-bypass time-range TC_TR_MAX` |
| 表项面 | DUTA：`show running-config`（子用例 0010.9：user-define（UDF）ACL 满参数 rule 组合） | 回显同时包含 ACL 名称行及全部 7 条 rule（共 8 项期望内容）：`user-define access-list TC_UDF`；`10 permit l2-head 0x00000800 0x0000ffff 12 time-range TC_TR_MAX`；`50 permit l2-head 0x00000800 0x0000ffff 12 ipv4-head 0x00004500 0x0000ffff 0 time-range TC_TR_MAX`；`60 permit l2-head 0x00000800 0x0000ffff 12 ipv4-head 0x00004500 0x0000ffff 0 l4-head 0x00000050 0x0000ffff 0 time-range TC_TR_MAX`；`20 deny ipv4-head 0x00004500 0x0000ffff 0 time-range TC_TR_MAX`；`30 permit l4-head 0x00000050 0x0000ffff 0 time-range TC_TR_MAX`；`40 deny l2-head 0x00000806 0x0000ffff 12`；`70 deny l2-head 0x00000000 0x0000ffff 0 ipv4-head 0x00000000 0x0000ffff 0` |
| 协议状态面 | DUTA：按 4.1 下发各子用例配置命令 | 所有配置命令均被接受，未出现 `% Invalid input`、`% Incomplete command` 等错误回显 |
| 恢复 / 资源面 | 第 5 章清理后检查 | `show running-config` 中不含本用例 9 个子用例创建的任何 ACL 与 time-range 对象，残留对象数 = 0 |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

各子用例的清理命令如下：

子用例 0010.1（IPv4 ACL（普通）满参数 rule 组合）：

DUTA：

```text
configure terminal
no ip access-list TC_IP_PLAIN
no time-range TC_TR_MAX
end
```

子用例 0010.2（IPv4 ACL basic 满参数 rule 组合）：

DUTA：

```text
configure terminal
no ip access-list TC_IP_BASIC basic
no time-range TC_TR_MAX
end
```

子用例 0010.3（MAC ACL 满参数 rule 组合）：

DUTA：

```text
configure terminal
no mac access-list TC_MAC
no time-range TC_TR_MAX
end
```

子用例 0010.4（MAC ACL basic 满参数 rule 组合）：

DUTA：

```text
configure terminal
no mac access-list TC_MAC_BASIC basic
no time-range TC_TR_MAX
end
```

子用例 0010.5（MPLS ACL 满参数 rule 组合）：

DUTA：

```text
configure terminal
no mpls access-list TC_MPLS
no time-range TC_TR_MAX
end
```

子用例 0010.6（MPLS ACL extend 满参数 rule 组合）：

DUTA：

```text
configure terminal
no mpls access-list TC_MPLS_EXT extend
no time-range TC_TR_MAX
end
```

子用例 0010.7（ARP ACL 满参数 rule 组合）：

DUTA：

```text
configure terminal
no arp access-list TC_ARP
end
```

子用例 0010.8（control-plane ACL 满参数 exception 组合）：

DUTA：

```text
configure terminal
no control-plane access-list TC_CP
no time-range TC_TR_MAX
end
```

子用例 0010.9（user-define（UDF）ACL 满参数 rule 组合）：

DUTA：

```text
configure terminal
no user-define access-list TC_UDF
no time-range TC_TR_MAX
end
```

清理后检查：

- 在 DUTA 执行 `show running-config`，确认上述 ACL、time-range 等对象均已删除，残留对象数 = 0。
- 清理命令返回成功，无 `% Invalid input`、`% Incomplete command` 等错误回显。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 步骤：基线 / 子用例 0010.1 下发配置 | 所有配置命令均被接受，无错误回显 |  |  |  |
| 步骤：观测 / 子用例 0010.1 查询运行配置 | 回显同时包含 ACL 名称行及全部 16 条 rule 期望内容（共 17 项期望内容），字段与设备规范化结果一致 |  |  |  |
| 步骤：清理 / 子用例 0010.1 删除本子用例对象 | 清理命令均执行成功，无本用例残留对象 |  |  |  |
| 步骤：基线 / 子用例 0010.2 下发配置 | 所有配置命令均被接受，无错误回显 |  |  |  |
| 步骤：观测 / 子用例 0010.2 查询运行配置 | 回显同时包含 ACL 名称行及全部 5 条 rule 期望内容（共 6 项期望内容），字段与设备规范化结果一致 |  |  |  |
| 步骤：清理 / 子用例 0010.2 删除本子用例对象 | 清理命令均执行成功，无本用例残留对象 |  |  |  |
| 步骤：基线 / 子用例 0010.3 下发配置 | 所有配置命令均被接受，无错误回显 |  |  |  |
| 步骤：观测 / 子用例 0010.3 查询运行配置 | 回显同时包含 ACL 名称行及全部 7 条 rule 期望内容（共 8 项期望内容），字段与设备规范化结果一致 |  |  |  |
| 步骤：清理 / 子用例 0010.3 删除本子用例对象 | 清理命令均执行成功，无本用例残留对象 |  |  |  |
| 步骤：基线 / 子用例 0010.4 下发配置 | 所有配置命令均被接受，无错误回显 |  |  |  |
| 步骤：观测 / 子用例 0010.4 查询运行配置 | 回显同时包含 ACL 名称行及全部 4 条 rule 期望内容（共 5 项期望内容），字段与设备规范化结果一致 |  |  |  |
| 步骤：清理 / 子用例 0010.4 删除本子用例对象 | 清理命令均执行成功，无本用例残留对象 |  |  |  |
| 步骤：基线 / 子用例 0010.5 下发配置 | 所有配置命令均被接受，无错误回显 |  |  |  |
| 步骤：观测 / 子用例 0010.5 查询运行配置 | 回显同时包含 ACL 名称行及全部 4 条 rule 期望内容（共 5 项期望内容），字段与设备规范化结果一致 |  |  |  |
| 步骤：清理 / 子用例 0010.5 删除本子用例对象 | 清理命令均执行成功，无本用例残留对象 |  |  |  |
| 步骤：基线 / 子用例 0010.6 下发配置 | 所有配置命令均被接受，无错误回显 |  |  |  |
| 步骤：观测 / 子用例 0010.6 查询运行配置 | 回显同时包含 ACL 名称行及全部 3 条 rule 期望内容（共 4 项期望内容），字段与设备规范化结果一致 |  |  |  |
| 步骤：清理 / 子用例 0010.6 删除本子用例对象 | 清理命令均执行成功，无本用例残留对象 |  |  |  |
| 步骤：基线 / 子用例 0010.7 下发配置 | 所有配置命令均被接受，无错误回显 |  |  |  |
| 步骤：观测 / 子用例 0010.7 查询运行配置 | 回显同时包含 ACL 名称行及全部 4 条 rule 期望内容（共 5 项期望内容），字段与设备规范化结果一致 |  |  |  |
| 步骤：清理 / 子用例 0010.7 删除本子用例对象 | 清理命令均执行成功，无本用例残留对象 |  |  |  |
| 步骤：基线 / 子用例 0010.8 下发配置 | 所有配置命令均被接受，无错误回显 |  |  |  |
| 步骤：观测 / 子用例 0010.8 查询运行配置 | 回显同时包含 ACL 名称行及全部 48 条 rule 期望内容（共 49 项期望内容），字段与设备规范化结果一致 |  |  |  |
| 步骤：清理 / 子用例 0010.8 删除本子用例对象 | 清理命令均执行成功，无本用例残留对象 |  |  |  |
| 步骤：基线 / 子用例 0010.9 下发配置 | 所有配置命令均被接受，无错误回显 |  |  |  |
| 步骤：观测 / 子用例 0010.9 查询运行配置 | 回显同时包含 ACL 名称行及全部 7 条 rule 期望内容（共 8 项期望内容），字段与设备规范化结果一致 |  |  |  |
| 步骤：清理 / 子用例 0010.9 删除本子用例对象 | 清理命令均执行成功，无本用例残留对象 |  |  |  |
| 观测：表项面 / DUTA：`show running-config`（子用例 0010.1：IPv4 ACL（普通）满参数 rule 组合） | 回显同时包含 ACL 名称行及全部 16 条 rule（共 17 项期望内容） |  |  |  |
| 观测：表项面 / DUTA：`show running-config`（子用例 0010.2：IPv4 ACL basic 满参数 rule 组合） | 回显同时包含 ACL 名称行及全部 5 条 rule（共 6 项期望内容） |  |  |  |
| 观测：表项面 / DUTA：`show running-config`（子用例 0010.3：MAC ACL 满参数 rule 组合） | 回显同时包含 ACL 名称行及全部 7 条 rule（共 8 项期望内容） |  |  |  |
| 观测：表项面 / DUTA：`show running-config`（子用例 0010.4：MAC ACL basic 满参数 rule 组合） | 回显同时包含 ACL 名称行及全部 4 条 rule（共 5 项期望内容） |  |  |  |
| 观测：表项面 / DUTA：`show running-config`（子用例 0010.5：MPLS ACL 满参数 rule 组合） | 回显同时包含 ACL 名称行及全部 4 条 rule（共 5 项期望内容） |  |  |  |
| 观测：表项面 / DUTA：`show running-config`（子用例 0010.6：MPLS ACL extend 满参数 rule 组合） | 回显同时包含 ACL 名称行及全部 3 条 rule（共 4 项期望内容） |  |  |  |
| 观测：表项面 / DUTA：`show running-config`（子用例 0010.7：ARP ACL 满参数 rule 组合） | 回显同时包含 ACL 名称行及全部 4 条 rule（共 5 项期望内容） |  |  |  |
| 观测：表项面 / DUTA：`show running-config`（子用例 0010.8：control-plane ACL 满参数 exception 组合） | 回显同时包含 ACL 名称行及全部 48 条 rule（共 49 项期望内容） |  |  |  |
| 观测：表项面 / DUTA：`show running-config`（子用例 0010.9：user-define（UDF）ACL 满参数 rule 组合） | 回显同时包含 ACL 名称行及全部 7 条 rule（共 8 项期望内容） |  |  |  |
| 观测：协议状态面 / DUTA：按 4.1 下发各子用例配置命令 | 所有配置命令均被接受，未出现 `% Invalid input`、`% Incomplete command` 等错误回显 |  |  |  |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | `show running-config` 中不含本用例 9 个子用例创建的任何 ACL 与 time-range 对象，残留对象数 = 0 |  |  |  |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0010.1` |  |  |  |
| `0010.2` |  |  |  |
| `0010.3` |  |  |  |
| `0010.4` |  |  |  |
| `0010.5` |  |  |  |
| `0010.6` |  |  |  |
| `0010.7` |  |  |  |
| `0010.8` |  |  |  |
| `0010.9` |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
