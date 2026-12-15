# policy-map type qos 全部标记/动作变体

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：policy-map type qos 全部标记/动作变体
- 所属特性 / 分组：`10-TRAFFIC_MANAGEMENT` / `01-qos` / `02-policy_map`
- 级别：P1
- 类型：CLI

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default`；表项、实例或邻居数满足用例要求 |
| 软件版本 | 支持本用例特性的软件版本，且接受 4.1 中全部命令 |
| License | 支持policy-map相关命令 |
| 端口数量 | 按拓扑配置所需接口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

单设备 CLI 用例，无需额外拓扑；设备通过管理网或带内口登录。

## 3. 预置条件

### 3.1 初始状态

- 初始状态：DUT 接口处于默认二层状态；本用例涉及的 VLAN、VRF、协议进程、静态路由、ACL、QoS 对象及隧道均为空；测试仪端口（无）已按第 2 章拓扑连接；设备可通过管理网或带内口登录并进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
table-map TC_TM_C
map from 0 to 1
map from 1 2 3 4 5 6 7 to 7
default copy
end
configure terminal
table-map TC_TM_D
map from 0 to 8
map from 1 2 3 4 5 6 7 to 16
default copy
end
configure terminal
class-map type qos TC_Q_0
match cos 0
end
configure terminal
class-map type qos TC_Q_1
match cos 1
end
configure terminal
class-map type qos TC_Q_2
match cos 2
end
configure terminal
class-map type qos TC_Q_3
match cos 3
end
configure terminal
class-map type qos TC_Q_4
match cos 4
end
configure terminal
class-map type qos TC_Q_5
match cos 5
end
configure terminal
class-map type qos TC_Q_6
match cos 6
end
configure terminal
class-map type qos TC_Q_7
match cos 7
end
configure terminal
class-map type qos TC_Q_D1
match dscp af11
end
configure terminal
class-map type qos TC_Q_D2
match dscp af12
end
configure terminal
class-map type qos TC_Q_D3
match dscp af13
end
configure terminal
class-map type qos TC_Q_D4
match dscp af21
end
configure terminal
class-map type qos TC_Q_D5
match dscp af22
end
configure terminal
class-map type qos TC_Q_D6
match dscp af23
end
configure terminal
class-map type qos TC_Q_D7
match dscp af31
end
configure terminal
class-map type qos TC_Q_D8
match dscp af32
end
configure terminal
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
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 下发初始配置 | 按 4.1 在 DUTA 下发配置 | 所有配置命令均被接受，无错误回显 |
| 基线 | 查询并校验 | DUTA：`show running-config` | 回显同时包含 `policy-map type qos TC_PM_QOS`；`class type qos TC_Q_0`；`set cos 5`；`set cos inner 5`；`class type qos TC_Q_1`；`set dscp af11`；`class type qos TC_Q_2`；`set cos cos table TC_TM_C`；`class type qos TC_Q_4`；`set dscp dscp table TC_TM_D`；`class type qos TC_Q_5`；`set dscp cos table TC_TM_C`；`class type qos TC_Q_6`；`set traffic-class 2`；`class type qos TC_Q_7`；`set priority 5`；`class type qos TC_Q_D1`；`set color yellow`；`set color red`；`class type qos TC_Q_D4`；`statistics enable`；`class type qos TC_Q_D5`；`policer color-blind cir 1000`；`class type qos TC_Q_D6`；`policer pps color-aware cir 1000`；`class type qos TC_Q_D7`；`aggregate-policer TC_AGG`；`class type qos TC_Q_D8`；`set traffic-class 4`；`class type qos class-default` |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 计数 / 告警面 | DUTA：`show running-config` | 回显同时包含 `policy-map type qos TC_PM_QOS`；`class type qos TC_Q_0`；`set cos 5`；`set cos inner 5`；`class type qos TC_Q_1`；`set dscp af11`；`class type qos TC_Q_2`；`set cos cos table TC_TM_C`；`class type qos TC_Q_4`；`set dscp dscp table TC_TM_D`；`class type qos TC_Q_5`；`set dscp cos table TC_TM_C`；`class type qos TC_Q_6`；`set traffic-class 2`；`class type qos TC_Q_7`；`set priority 5`；`class type qos TC_Q_D1`；`set color yellow`；`set color red`；`class type qos TC_Q_D4`；`statistics enable`；`class type qos TC_Q_D5`；`policer color-blind cir 1000`；`class type qos TC_Q_D6`；`policer pps color-aware cir 1000`；`class type qos TC_Q_D7`；`aggregate-policer TC_AGG`；`class type qos TC_Q_D8`；`set traffic-class 4`；`class type qos class-default` |
| 协议状态面 | DUTA：按 4.1 下发配置命令 | 所有配置命令均被接受，未出现 `% Invalid input`、`% Incomplete command` 等错误回显 |
| 表项面 | DUTA：配置表项检查 | 4.1 中新增的配置对象已建立并写入设备运行配置/表项，无错误回显 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

DUTA：

```text
configure terminal
no policy-map TC_PM_QOS
no class-map TC_Q_0
no class-map TC_Q_1
no class-map TC_Q_2
no class-map TC_Q_3
no class-map TC_Q_4
no class-map TC_Q_5
no class-map TC_Q_6
no class-map TC_Q_7
no class-map TC_Q_D1
no class-map TC_Q_D2
no class-map TC_Q_D3
no class-map TC_Q_D4
no class-map TC_Q_D5
no class-map TC_Q_D6
no class-map TC_Q_D7
no class-map TC_Q_D8
no qos aggregate-policer TC_AGG
no table-map TC_TM_C
no table-map TC_TM_D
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
| 步骤：基线 / 查询并校验 | 回显同时包含 `policy-map type qos TC_PM_QOS`；`class type qos TC_Q_0`；`set cos 5`；`set cos inner 5`；`class type qos TC_Q_1`；`set dscp af11`；`class type qos TC_Q_2`；`set cos cos table TC_TM_C`；`class type qos TC_Q_4`；`set dscp dscp table TC_TM_D`；`class type qos TC_Q_5`；`set dscp cos table TC_TM_C`；`class type qos TC_Q_6`；`set traffic-class 2`；`class type qos TC_Q_7`；`set priority 5`；`class type qos TC_Q_D1`；`set color yellow`；`set color red`；`class type qos TC_Q_D4`；`statistics enable`；`class type qos TC_Q_D5`；`policer color-blind cir 1000`；`class type qos TC_Q_D6`；`policer pps color-aware cir 1000`；`class type qos TC_Q_D7`；`aggregate-policer TC_AGG`；`class type qos TC_Q_D8`；`set traffic-class 4`；`class type qos class-default` |  |  |  |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 观测：计数 / 告警面 / DUTA：`show running-config` | 回显同时包含 `policy-map type qos TC_PM_QOS`；`class type qos TC_Q_0`；`set cos 5`；`set cos inner 5`；`class type qos TC_Q_1`；`set dscp af11`；`class type qos TC_Q_2`；`set cos cos table TC_TM_C`；`class type qos TC_Q_4`；`set dscp dscp table TC_TM_D`；`class type qos TC_Q_5`；`set dscp cos table TC_TM_C`；`class type qos TC_Q_6`；`set traffic-class 2`；`class type qos TC_Q_7`；`set priority 5`；`class type qos TC_Q_D1`；`set color yellow`；`set color red`；`class type qos TC_Q_D4`；`statistics enable`；`class type qos TC_Q_D5`；`policer color-blind cir 1000`；`class type qos TC_Q_D6`；`policer pps color-aware cir 1000`；`class type qos TC_Q_D7`；`aggregate-policer TC_AGG`；`class type qos TC_Q_D8`；`set traffic-class 4`；`class type qos class-default` |  |  |  |
| 观测：协议状态面 / DUTA：按 4.1 下发配置命令 | 所有配置命令均被接受，未出现 `% Invalid input`、`% Incomplete command` 等错误回显 |  |  |  |
| 观测：表项面 / DUTA：配置表项检查 | 4.1 中新增的配置对象已建立并写入设备运行配置/表项，无错误回显 |  |  |  |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
