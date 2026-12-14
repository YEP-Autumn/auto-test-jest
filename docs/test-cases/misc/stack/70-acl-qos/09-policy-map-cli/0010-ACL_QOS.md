# policy-map type qos 全部标记与动作变体下发与回显

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：policy-map type qos 全部标记与动作变体下发与回显
- 所属特性 / 分组：`misc/stack/70-acl-qos`
- 级别：P1
- 类型：CLI

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 两台设备组成堆叠，master = slot 1，standby = slot 2；ACL / class-map / policy-map 条目数满足用例要求 |
| 软件版本 | 支持本文档所列 ACL / QoS 命令 |
| License | 无 |
| 端口数量 | `PortA` ~ `PortD` 存在 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

## 3. 预置条件

### 3.1 初始状态

- 初始状态：master 与 standby 两侧 `show running-config` 均无本特性历史残留；用例之间对象名不重复（`time-range` / ACL / class-map 等重名会互相干扰）；`PortA`~`PortD` 存在且未被其它用例改动；用例结束后按第 5 节恢复

## 4. 测试步骤与预期结果

### 4.1 配置

```text
table-map TC_TM_C
map from 0 to 1
map from 1 2 3 4 5 6 7 to 7
default copy
exit
table-map TC_TM_D
map from 0 to 8
map from 1 2 3 4 5 6 7 to 16
default copy
exit
class-map type qos TC_Q_0
match cos 0
exit
class-map type qos TC_Q_1
match cos 1
exit
class-map type qos TC_Q_2
match cos 2
exit
class-map type qos TC_Q_3
match cos 3
exit
class-map type qos TC_Q_4
match cos 4
exit
class-map type qos TC_Q_5
match cos 5
exit
class-map type qos TC_Q_6
match cos 6
exit
class-map type qos TC_Q_7
match cos 7
exit
class-map type qos TC_Q_D1
match dscp af11
exit
class-map type qos TC_Q_D2
match dscp af12
exit
class-map type qos TC_Q_D3
match dscp af13
exit
class-map type qos TC_Q_D4
match dscp af21
exit
class-map type qos TC_Q_D5
match dscp af22
exit
class-map type qos TC_Q_D6
match dscp af23
exit
class-map type qos TC_Q_D7
match dscp af31
exit
class-map type qos TC_Q_D8
match dscp af32
exit
qos aggregate-policer TC_AGG color-blind cir 2000 cbs 20000 statistics
policy-map type qos TC_PM_QOS
class type qos TC_Q_0
set cos 5
set cos inner 5
quit
class type qos TC_Q_1
set dscp af11
quit
class type qos TC_Q_2
set cos cos table TC_TM_C
quit
class type qos TC_Q_4
set dscp dscp table TC_TM_D
quit
class type qos TC_Q_5
set dscp cos table TC_TM_C
quit
class type qos TC_Q_6
set traffic-class 2
quit
class type qos TC_Q_7
set priority 5
quit
class type qos TC_Q_D1
quit
class type qos TC_Q_D2
set color yellow
quit
class type qos TC_Q_D3
set color red
quit
class type qos TC_Q_D4
statistics enable
quit
class type qos TC_Q_D5
policer color-blind cir 1000 cbs 10000 eir 2000 ebs 20000 conform transmit set-traffic-class 1 exceed transmit violate drop statistics
quit
class type qos TC_Q_D6
policer pps color-aware cir 1000 cbs 100 eir 2000 ebs 200 conform drop exceed drop violate drop statistics
quit
class type qos TC_Q_D7
aggregate-policer TC_AGG
quit
class type qos TC_Q_D8
set traffic-class-all 4
quit
class type qos class-default
set cos 3
quit
exit
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 配置 | 下发配置 | 按 4.1 执行 | 每条命令都被接受，无 `% Invalid input` / `% Incomplete command` / `% Ambiguous command` 报错 |
| 观测 | `stack connect slot 2` | DUTA（master）：`stack connect slot 2` | 成功进入 standby 的 shell，无报错（该命令与第 4 步的 `exit` 不保证有成功回显，判定以「能否继续敲命令」为准） |
| 观测 | `show running-config` | DUTA（standby / slot 2）：`show running-config` | 回显包含本用例配置的每一条（即 master 的配置已同步到 standby）；有「回显差异」的按差异后的形式出现 |
| 观测 | `exit` | DUTA（standby）：`exit` | 退出 standby shell，回到 master |
| 清理 | 清理 | 按第 5 章执行 | 再查 `show running-config`，对应对象与规则消失，无残留 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 表项 / 配置面 | `show running-config`（standby） | 回显包含 `table-map TC_TM_C` 及本用例其他配置 |
| 回显差异 | 对比下发与回显 | **回显差异** |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

## 5. 清理

公共清理：在 master（slot 1）上逐条用例执行完后删除本用例创建的对象，并确认 `show running-config` 中不再出现。
清理后未再进 standby 复查，如需确认删除已同步到 standby，可再执行 `stack connect slot 2` + `show running-config`。

| 用例 | 清理命令（全局配置模式） |
| --- | --- |
| 0010 / 0020 / 0030 | `no ip access-list <名称>`、`no time-range TC_TR_MAX` |
| 0040 / 0050 | `no mac access-list <名称>`、`no time-range TC_TR_MAX` |
| 0060 / 0070 | `no mpls access-list <名称>`、`no time-range TC_TR_MAX` |
| 0080 | `no arp access-list TC_ARP` |
| 0090 | `no control-plane access-list TC_CP`、`no time-range TC_TR_MAX` |
| 0100 | `no user-define access-list TC_UDF`、`no time-range TC_TR_MAX` |
| 0110 | `no time-range TC_TR_ABS` / `TC_TR_DAILY` / `TC_TR_WEEK` / `TC_TR_WEEKDAYS` / `TC_TR_WEEKEND` |
| 0120 | `no class-map TC_CM_QOS_ACL` / `TC_CM_QOS_COS` / `TC_CM_QOS_COS_IN` / `TC_CM_QOS_DSCP`、`no ip access-list TC_ACL_CM` |
| 0130 / 0140 / 0150 | `no class-map <名称>`，0140 另加 `no control-plane access-list TC_ACL_CP2`，0150 另加 `no ip access-list TC_ACL_L` |
| 0010 | `no policy-map TC_PM_QOS`、`no class-map TC_Q_0`~`TC_Q_7` 与 `TC_Q_D1`~`TC_Q_D8`、`no qos aggregate-policer TC_AGG`、`no table-map TC_TM_C` / `TC_TM_D` |
| 0170 | `no policy-map TC_PM_AGG`、`no class-map TC_CM_AGG` / `TC_CM_POL` / `TC_CM_PPS`、`no qos aggregate-policer TC_AGG` |
| 0180 | `no policy-map TC_PM_TC`、`no class-map TC_TC_1`~`TC_TC_8` |
| 0190 | `no policy-map TC_PM_CP`、`no class-map TC_CM_PMCP`、`no control-plane access-list TC_ACL_PMCP` |
| 0200 | `no table-map TC_TM` / `TC_TM2` / `TC_TM3` |
| 0210 | `no policy-map TC_PM_PERF`、`no class-map TC_PMF_C` |
| 0220 | `no access-group input` / `no access-group output`（`interface PortA` 下）、`no ip access-list TC_ACL_IF` |
| 0230 | `no service-policy type qos input`（`interface PortA` 下）、`no policy-map TC_PM_SP`、`no class-map TC_CM_SP`、`no ip access-list TC_ACL_SP` |
| 0240 | `no qos policer input` / `no qos policer output`（`interface PortA` 下） |
| 0250 | `no http server acl`、`no snmp-server access-group`、`no acl-statistics exclude-drop enable`、`no ip access-list TC_ACL_G` |
| 0260 / 0270 | 各接口下 `no trust` / `no qos shape rate` |
| 0280 | `no service-policy type traffic-class`（`interface PortA` 下）、`no policy-map TC_IF_PM`、`no class-map TC_IF_TC` |
| 0290 | `no vlan-group TC_VG`、`vlan database` 下 `no vlan 100`、`no port-group TC_PG`、`no ip access-list TC_G_ACL` |
| 0300 | 同 0290，另加 `no policy-map acl`、`no class-map TC_G_CM` |
| 0310 | `interface PortA` 下 `no access-group input` / `no service-policy type qos input`、`no policy-map TC_C_PM`、`no class-map TC_C_CM_ACL` / `TC_C_CM_COS`、`no ip access-list TC_C_IP` |
| 0320 | `no class-map TC_C_CM_MAC`、`no mac access-list TC_C_MAC` |
| 0330 | `no policy-map TC_C_PM_CP`、`no class-map TC_C_CM_CP`、`no control-plane access-list TC_C_CPACL` |
| 0340 | `no ip access-list TC_C_TRACL`、`no user-define access-list TC_C_UDF`、`no time-range TC_C_TR` |

删除顺序：**先删引用方（policy-map → class-map → ACL / time-range）**，再删被引用对象；
若设备拒绝删除被引用的对象，先解绑（`no access-group …` / `no service-policy …`）再删。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 表项 / 配置面 | 见 4.4 判据 | | | |
| 回显差异 | 见 4.4 判据 | | | |
| 恢复 / 资源面 | 见 4.4 判据 | | | |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0010` | | | |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
