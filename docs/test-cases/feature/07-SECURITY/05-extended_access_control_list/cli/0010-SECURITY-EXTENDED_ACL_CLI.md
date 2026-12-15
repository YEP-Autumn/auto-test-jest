# IPv4 ACL extend 满参数 rule 组合

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：IPv4 ACL extend 满参数 rule 组合
- 所属特性 / 分组：`07-SECURITY` / `05-extended_access_control_list`
- 级别：P1
- 类型：CLI

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default`；支持 IPv4 扩展 ACL 满参数规则配置 |
| 软件版本 | 支持本用例特性的软件版本，且接受 4.1 中全部命令 |
| License | 支持扩展访问控制列表配置相关命令 |
| 端口数量 | 无（单设备 CLI 用例，不配置业务接口） |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

单设备 CLI 用例，无需额外拓扑；设备通过管理网或带内口登录。

## 3. 预置条件

### 3.1 初始状态

- 初始状态：DUT 接口处于默认二层状态；本用例涉及的 VLAN、VRF、协议进程、静态路由、ACL、QoS 对象及隧道均为空；设备可通过管理网或带内口登录并进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
time-range TC_TR_MAX
periodic 08:00 daily to 18:00
end
configure terminal
ip access-list TC_IP_EXT extend
10 deny tcp any any
20 permit tcp host 10.1.1.1 src-port range 1024 2048 10.2.2.0 0.0.0.255 dst-port eq 80 established ip-precedence 5 ecn 1 non-fragment routed-packet options packet-length range 64 1500 time-range TC_TR_MAX
30 permit tcp 10.0.0.0 0.0.0.255 src-port gt 1024 any dst-port lt 1024 match-all ack syn dscp 10 ecn 2 first-fragment routed-packet options packet-length eq 500 time-range TC_TR_MAX
40 permit udp 10.3.0.0 0.0.0.255 src-port range 1 100 any dst-port range 1 65535 dscp 12 ecn 3 non-or-first-fragment options packet-length gt 100 time-range TC_TR_MAX
50 permit icmp any any icmp-type 8 icmp-code 0 ip-precedence 5 ecn 1 non-first-fragment time-range TC_TR_MAX
60 deny icmp 10.1.0.0 0.0.0.255 any icmp-type 3 ip-precedence 3 options
70 permit igmp any any host-query ip-precedence 5 ecn 0 options time-range TC_TR_MAX
80 deny igmp 10.2.0.0 0.0.0.255 any ip-precedence 4 ecn 1
90 permit gre any any key 1 mask 0xffff ip-precedence 5 ecn 1 non-fragment routed-packet options time-range TC_TR_MAX
100 deny nvgre any any vsid 100 mask 0xffffff ip-precedence 5 ecn 2 routed-packet
110 permit 50 any any dscp 20 ecn 1 non-fragment routed-packet options time-range TC_TR_MAX
120 deny 89 10.0.0.0 0.0.0.255 10.1.0.0 0.0.255.255 ip-precedence 5 ecn 1
130 permit any any any dscp 10 ecn 0 non-fragment routed-packet options time-range TC_TR_MAX
140 permit src-mac host 0011.2233.4455 dest-mac host 0011.2233.4466 vlan 10 cos 3 inner-vlan 20 inner-cos 4 arp-packet arp-op-code 1 sender-ip 1.1.1.0 0.0.0.255 target-ip any time-range TC_TR_MAX
150 deny src-mac any dest-mac any untag-vlan packet-length range 64 1500 time-range TC_TR_MAX
160 permit src-mac any vlan 10 cos 3 arp-packet sender-ip host 1.1.1.1
170 deny src-mac any vlan 30
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 下发初始配置 | 按 4.1 在 DUTA 下发配置 | 所有配置命令均被接受，无错误回显 |
| 基线 | 查询并校验 | DUTA：`show running-config` | 回显同时包含 `ip access-list TC_IP_EXT extend`；`20 permit tcp host 10.1.1.1 src-port range 1024 2048 10.2.2.0 0.0.0.255 dst-port eq 80 established ip-precedence 5 ecn 1 non-fragment routed-packet options packet-length range 64 1500 time-range TC_TR_MAX`；`30 permit tcp 10.0.0.0 0.0.0.255 src-port gt 1024 any dst-port lt 1024 match-all ack syn dscp 10 ecn 2 first-fragment routed-packet options packet-length eq 500 time-range TC_TR_MAX`；`40 permit udp 10.3.0.0 0.0.0.255 src-port range 1 100 any dst-port range 1 65535 dscp 12 ecn 3 non-or-first-fragment options packet-length gt 100 time-range TC_TR_MAX`；`90 permit gre any any key 1 mask 0x0000ffff ip-precedence 5 ecn 1 non-fragment routed-packet options time-range TC_TR_MAX`；`140 permit src-mac host 0011.2233.4455 dest-mac host 0011.2233.4466 vlan 10 cos 3 inner-vlan 20 inner-cos 4 arp-packet arp-op-code 1 sender-ip 1.1.1.0 0.0.0.255 target-ip any time-range TC_TR_MAX`；`10 deny tcp any any`；`50 permit icmp any any icmp-type 8 icmp-code 0 ip-precedence 5 ecn 1 non-first-fragment time-range TC_TR_MAX`；`60 deny icmp 10.1.0.0 0.0.0.255 any icmp-type 3 ip-precedence 3 options`；`70 permit igmp any any host-query ip-precedence 5 ecn 0 options time-range TC_TR_MAX`；`80 deny igmp 10.2.0.0 0.0.0.255 any ip-precedence 4 ecn 1`；`100 deny nvgre any any vsid 100 mask 0xffffff ip-precedence 5 ecn 2 routed-packet`；`110 permit 50 any any dscp 20 ecn 1 non-fragment routed-packet options time-range TC_TR_MAX`；`120 deny 89 10.0.0.0 0.0.0.255 10.1.0.0 0.0.255.255 ip-precedence 5 ecn 1`；`130 permit any any any dscp 10 ecn 0 non-fragment routed-packet options time-range TC_TR_MAX`；`150 deny src-mac any dest-mac any untag-vlan packet-length range 64 1500 time-range TC_TR_MAX`；`160 permit src-mac any dest-mac any vlan 10 cos 3 arp-packet sender-ip host 1.1.1.1`；`170 deny src-mac any dest-mac any vlan 30` |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | DUTA：按 4.1/4.2 执行配置命令 | 配置命令逐条执行成功，未出现 `% Invalid input`、`% Incomplete command` 等错误回显 |
| 表项面 | DUTA：`show running-config` | 回显同时包含 `ip access-list TC_IP_EXT extend`；`20 permit tcp host 10.1.1.1 src-port range 1024 2048 10.2.2.0 0.0.0.255 dst-port eq 80 established ip-precedence 5 ecn 1 non-fragment routed-packet options packet-length range 64 1500 time-range TC_TR_MAX`；`30 permit tcp 10.0.0.0 0.0.0.255 src-port gt 1024 any dst-port lt 1024 match-all ack syn dscp 10 ecn 2 first-fragment routed-packet options packet-length eq 500 time-range TC_TR_MAX`；`40 permit udp 10.3.0.0 0.0.0.255 src-port range 1 100 any dst-port range 1 65535 dscp 12 ecn 3 non-or-first-fragment options packet-length gt 100 time-range TC_TR_MAX`；`90 permit gre any any key 1 mask 0x0000ffff ip-precedence 5 ecn 1 non-fragment routed-packet options time-range TC_TR_MAX`；`140 permit src-mac host 0011.2233.4455 dest-mac host 0011.2233.4466 vlan 10 cos 3 inner-vlan 20 inner-cos 4 arp-packet arp-op-code 1 sender-ip 1.1.1.0 0.0.0.255 target-ip any time-range TC_TR_MAX`；`10 deny tcp any any`；`50 permit icmp any any icmp-type 8 icmp-code 0 ip-precedence 5 ecn 1 non-first-fragment time-range TC_TR_MAX`；`60 deny icmp 10.1.0.0 0.0.0.255 any icmp-type 3 ip-precedence 3 options`；`70 permit igmp any any host-query ip-precedence 5 ecn 0 options time-range TC_TR_MAX`；`80 deny igmp 10.2.0.0 0.0.0.255 any ip-precedence 4 ecn 1`；`100 deny nvgre any any vsid 100 mask 0xffffff ip-precedence 5 ecn 2 routed-packet`；`110 permit 50 any any dscp 20 ecn 1 non-fragment routed-packet options time-range TC_TR_MAX`；`120 deny 89 10.0.0.0 0.0.0.255 10.1.0.0 0.0.255.255 ip-precedence 5 ecn 1`；`130 permit any any any dscp 10 ecn 0 non-fragment routed-packet options time-range TC_TR_MAX`；`150 deny src-mac any dest-mac any untag-vlan packet-length range 64 1500 time-range TC_TR_MAX`；`160 permit src-mac any dest-mac any vlan 10 cos 3 arp-packet sender-ip host 1.1.1.1`；`170 deny src-mac any dest-mac any vlan 30` |
| 恢复 / 资源面 | 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 中不含本用例新增配置对象（残留对象数 = 0） |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

DUTA：

```text
configure terminal
no ip access-list TC_IP_EXT extend
no time-range TC_TR_MAX
end
```

清理后检查：

- 在 DUTA 执行 `show running-config`，确认 4.1 与 4.2 中新增的配置对象均已删除，残留对象数 = 0。
- 清理命令返回成功，无 `% Invalid input`、`% Incomplete command` 等错误回显。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 步骤：基线 / 下发初始配置 | 所有配置命令均被接受，无错误回显 |  |  |  |
| 步骤：基线 / 查询并校验 | 回显同时包含 `ip access-list TC_IP_EXT extend`；`20 permit tcp host 10.1.1.1 src-port range 1024 2048 10.2.2.0 0.0.0.255 dst-port eq 80 established ip-precedence 5 ecn 1 non-fragment routed-packet options packet-length range 64 1500 time-range TC_TR_MAX`；`30 permit tcp 10.0.0.0 0.0.0.255 src-port gt 1024 any dst-port lt 1024 match-all ack syn dscp 10 ecn 2 first-fragment routed-packet options packet-length eq 500 time-range TC_TR_MAX`；`40 permit udp 10.3.0.0 0.0.0.255 src-port range 1 100 any dst-port range 1 65535 dscp 12 ecn 3 non-or-first-fragment options packet-length gt 100 time-range TC_TR_MAX`；`90 permit gre any any key 1 mask 0x0000ffff ip-precedence 5 ecn 1 non-fragment routed-packet options time-range TC_TR_MAX`；`140 permit src-mac host 0011.2233.4455 dest-mac host 0011.2233.4466 vlan 10 cos 3 inner-vlan 20 inner-cos 4 arp-packet arp-op-code 1 sender-ip 1.1.1.0 0.0.0.255 target-ip any time-range TC_TR_MAX`；`10 deny tcp any any`；`50 permit icmp any any icmp-type 8 icmp-code 0 ip-precedence 5 ecn 1 non-first-fragment time-range TC_TR_MAX`；`60 deny icmp 10.1.0.0 0.0.0.255 any icmp-type 3 ip-precedence 3 options`；`70 permit igmp any any host-query ip-precedence 5 ecn 0 options time-range TC_TR_MAX`；`80 deny igmp 10.2.0.0 0.0.0.255 any ip-precedence 4 ecn 1`；`100 deny nvgre any any vsid 100 mask 0xffffff ip-precedence 5 ecn 2 routed-packet`；`110 permit 50 any any dscp 20 ecn 1 non-fragment routed-packet options time-range TC_TR_MAX`；`120 deny 89 10.0.0.0 0.0.0.255 10.1.0.0 0.0.255.255 ip-precedence 5 ecn 1`；`130 permit any any any dscp 10 ecn 0 non-fragment routed-packet options time-range TC_TR_MAX`；`150 deny src-mac any dest-mac any untag-vlan packet-length range 64 1500 time-range TC_TR_MAX`；`160 permit src-mac any dest-mac any vlan 10 cos 3 arp-packet sender-ip host 1.1.1.1`；`170 deny src-mac any dest-mac any vlan 30` |  |  |  |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 观测：协议状态面 / DUTA：按 4.1/4.2 执行配置命令 | 配置命令逐条执行成功，未出现 `% Invalid input`、`% Incomplete command` 等错误回显 |  |  |  |
| 观测：表项面 / DUTA：`show running-config` | 回显同时包含 `ip access-list TC_IP_EXT extend`；`20 permit tcp host 10.1.1.1 src-port range 1024 2048 10.2.2.0 0.0.0.255 dst-port eq 80 established ip-precedence 5 ecn 1 non-fragment routed-packet options packet-length range 64 1500 time-range TC_TR_MAX`；`30 permit tcp 10.0.0.0 0.0.0.255 src-port gt 1024 any dst-port lt 1024 match-all ack syn dscp 10 ecn 2 first-fragment routed-packet options packet-length eq 500 time-range TC_TR_MAX`；`40 permit udp 10.3.0.0 0.0.0.255 src-port range 1 100 any dst-port range 1 65535 dscp 12 ecn 3 non-or-first-fragment options packet-length gt 100 time-range TC_TR_MAX`；`90 permit gre any any key 1 mask 0x0000ffff ip-precedence 5 ecn 1 non-fragment routed-packet options time-range TC_TR_MAX`；`140 permit src-mac host 0011.2233.4455 dest-mac host 0011.2233.4466 vlan 10 cos 3 inner-vlan 20 inner-cos 4 arp-packet arp-op-code 1 sender-ip 1.1.1.0 0.0.0.255 target-ip any time-range TC_TR_MAX`；`10 deny tcp any any`；`50 permit icmp any any icmp-type 8 icmp-code 0 ip-precedence 5 ecn 1 non-first-fragment time-range TC_TR_MAX`；`60 deny icmp 10.1.0.0 0.0.0.255 any icmp-type 3 ip-precedence 3 options`；`70 permit igmp any any host-query ip-precedence 5 ecn 0 options time-range TC_TR_MAX`；`80 deny igmp 10.2.0.0 0.0.0.255 any ip-precedence 4 ecn 1`；`100 deny nvgre any any vsid 100 mask 0xffffff ip-precedence 5 ecn 2 routed-packet`；`110 permit 50 any any dscp 20 ecn 1 non-fragment routed-packet options time-range TC_TR_MAX`；`120 deny 89 10.0.0.0 0.0.0.255 10.1.0.0 0.0.255.255 ip-precedence 5 ecn 1`；`130 permit any any any dscp 10 ecn 0 non-fragment routed-packet options time-range TC_TR_MAX`；`150 deny src-mac any dest-mac any untag-vlan packet-length range 64 1500 time-range TC_TR_MAX`；`160 permit src-mac any dest-mac any vlan 10 cos 3 arp-packet sender-ip host 1.1.1.1`；`170 deny src-mac any dest-mac any vlan 30` |  |  |  |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 中不含本用例新增配置对象（残留对象数 = 0） |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
