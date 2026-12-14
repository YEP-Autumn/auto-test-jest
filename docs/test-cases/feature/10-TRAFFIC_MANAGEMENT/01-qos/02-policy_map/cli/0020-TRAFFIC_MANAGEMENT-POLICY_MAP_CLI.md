# policy-map type qos policer 全参数 + aggregate-policer

## 1. 基本信息

- 用例编号：`0020`
- 用例标题：policy-map type qos policer 全参数 + aggregate-policer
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
qos aggregate-policer TC_AGG color-blind cir 2000 cbs 20000 statistics
class-map type qos TC_CM_AGG
match cos 2
end
configure terminal
class-map type qos TC_CM_POL
match cos 4
end
configure terminal
class-map type qos TC_CM_PPS
match cos 5
end
configure terminal
policy-map type qos TC_PM_AGG
class type qos TC_CM_AGG
aggregate-policer TC_AGG
set traffic-class 2
quit
class type qos TC_CM_POL
policer color-aware cir 1000 cbs 10000 eir 2000 ebs 20000 conform transmit exceed drop violate drop statistics
quit
class type qos TC_CM_PPS
policer pps color-blind cir 1000 cbs 100 conform transmit set-traffic-class 3 exceed drop violate drop statistics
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
| 表项 / 配置面 | `show running-config` | 回显包含：`qos aggregate-policer TC_AGG`；`policy-map type qos TC_PM_AGG`；`class type qos TC_CM_AGG`；`aggregate-policer TC_AGG`；`class type qos TC_CM_POL`；`policer color-aware cir 1000` |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

## 5. 清理

```text
configure terminal
no policy-map TC_PM_AGG
no class-map TC_CM_AGG
no class-map TC_CM_POL
no class-map TC_CM_PPS
no qos aggregate-policer TC_AGG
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
| `0020` | | | |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
