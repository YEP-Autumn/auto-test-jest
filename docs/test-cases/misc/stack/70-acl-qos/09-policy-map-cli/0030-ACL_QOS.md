# policy-map type traffic-class 队列与调度动作下发与回显

## 1. 基本信息

- 用例编号：`0030`
- 用例标题：policy-map type traffic-class 队列与调度动作下发与回显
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
class-map type traffic-class TC_TC_1
match traffic-class 1
exit
class-map type traffic-class TC_TC_2
match traffic-class 2
exit
class-map type traffic-class TC_TC_3
match traffic-class 3
exit
class-map type traffic-class TC_TC_4
match traffic-class 4
exit
class-map type traffic-class TC_TC_5
match traffic-class 5
exit
class-map type traffic-class TC_TC_6
match traffic-class 6
exit
class-map type traffic-class TC_TC_7
match traffic-class 7
exit
class-map type traffic-class TC_TC_8
match traffic-class-all 0
exit
policy-map type traffic-class TC_PM_TC
class type traffic-class TC_TC_1
priority level 1
quit
class type traffic-class TC_TC_2
bandwidth percentage 10
quit
class type traffic-class TC_TC_3
queue-limit 100
quit
class type traffic-class TC_TC_4
queue-limit 100 ecn-threshold 80
quit
class type traffic-class TC_TC_5
queue-limit maximum
quit
class type traffic-class TC_TC_6
queue-limit maximum ecn-threshold maximum
quit
class type traffic-class TC_TC_7
queue-limit dynamic 1
quit
class type traffic-class TC_TC_8
random-detect maximum-threshold 100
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
| 表项 / 配置面 | `show running-config`（standby） | 回显包含 `class-map type traffic-class TC_TC_1` 及本用例其他配置 |
| 回显差异 | 对比下发与回显 | 无（`priority level` / `bandwidth percentage` / 4 种 `queue-limit` 形式 / |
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
| 0160 | `no policy-map TC_PM_QOS`、`no class-map TC_Q_0`~`TC_Q_7` 与 `TC_Q_D1`~`TC_Q_D8`、`no qos aggregate-policer TC_AGG`、`no table-map TC_TM_C` / `TC_TM_D` |
| 0170 | `no policy-map TC_PM_AGG`、`no class-map TC_CM_AGG` / `TC_CM_POL` / `TC_CM_PPS`、`no qos aggregate-policer TC_AGG` |
| 0030 | `no policy-map TC_PM_TC`、`no class-map TC_TC_1`~`TC_TC_8` |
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
| `0030` | | | |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
