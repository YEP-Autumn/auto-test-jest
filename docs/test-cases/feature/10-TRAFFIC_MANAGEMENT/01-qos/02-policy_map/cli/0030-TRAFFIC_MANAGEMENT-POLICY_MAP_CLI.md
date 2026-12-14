# policy-map type traffic-class 全部队列/调度动作

## 1. 基本信息

- 用例编号：`0030`
- 用例标题：policy-map type traffic-class 全部队列/调度动作
- 所属特性 / 分组：`10-TRAFFIC_MANAGEMENT` / `QoS配置` / `policy-map`
- 级别：P1
- 类型：CLI

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default`；表项、实例或邻居数满足用例要求 |
| 软件版本 | 无 |
| License | 支持policy-map相关命令 |
| 端口数量 | 至少 2 个可配置接口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

单设备 CLI 用例，无需额外拓扑；设备通过管理网或带内口登录。

## 3. 预置条件

### 3.1 初始状态

- 初始状态：设备接口处于默认二层或三层状态；本文档涉及的 VLAN、VRF、协议进程、静态路由、隧道、ACL、QoS 对象均为空；设备已具备 console、telnet 或 ssh 登录方式，可进入全局配置模式

## 4. 测试步骤与预期结果

### 4.1 配置

```text
configure terminal
class-map type traffic-class TC_TC_1
match traffic-class 1
end
configure terminal
class-map type traffic-class TC_TC_2
match traffic-class 2
end
configure terminal
class-map type traffic-class TC_TC_3
match traffic-class 3
end
configure terminal
class-map type traffic-class TC_TC_4
match traffic-class 4
end
configure terminal
class-map type traffic-class TC_TC_5
match traffic-class 5
end
configure terminal
class-map type traffic-class TC_TC_6
match traffic-class 6
end
configure terminal
class-map type traffic-class TC_TC_7
match traffic-class 7
end
configure terminal
class-map type traffic-class TC_TC_8
match traffic-class-all 0
end
configure terminal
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
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 配置 | 下发配置 | 按 4.1 执行 | 命令均被接受 |
| 观测 | 执行 `show running-config` | `show running-config` | 见 4.4 判据 |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 表项 / 配置面 | `show running-config` | 回显包含：`policy-map type traffic-class TC_PM_TC`；`priority level 1`；`bandwidth percentage 10`；`queue-limit 100`；`queue-limit maximum`；`queue-limit dynamic 1`；`random-detect maximum-threshold 100` |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

## 5. 清理

```text
configure terminal
no policy-map TC_PM_TC
no class-map TC_TC_1
no class-map TC_TC_2
no class-map TC_TC_3
no class-map TC_TC_4
no class-map TC_TC_5
no class-map TC_TC_6
no class-map TC_TC_7
no class-map TC_TC_8
end
```

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 表项 / 配置面 | 见 4.4 判据 | | | |
| 恢复 / 资源面 | 见 4.4 判据 | | | |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0030` | | | |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
