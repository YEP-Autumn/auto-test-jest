# 组合：IPv4 ACL + class-map + policy-map + 接口 service-policy

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：组合：IPv4 ACL + class-map + policy-map + 接口 service-policy
- 所属特性 / 分组：`10-TRAFFIC_MANAGEMENT` / `QoS配置` / `组合场景`
- 级别：P1
- 类型：CLI

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default`；表项、实例或邻居数满足用例要求 |
| 软件版本 | 无 |
| License | 支持组合场景相关命令 |
| 端口数量 | 至少 2 个可配置接口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

## 3. 预置条件

### 3.1 初始状态

- 初始状态：设备接口处于默认二层或三层状态；本文档涉及的 VLAN、VRF、协议进程、静态路由、隧道、ACL、QoS 对象均为空；设备已具备 console、telnet 或 ssh 登录方式，可进入全局配置模式

## 4. 测试步骤与预期结果

### 4.1 配置

```text
configure terminal
ip access-list TC_C_IP
10 permit tcp any any
20 deny udp any any
30 permit icmp any any
end
configure terminal
class-map type qos TC_C_CM_ACL
match access-group TC_C_IP
end
configure terminal
class-map type qos TC_C_CM_COS
match cos 3
end
configure terminal
policy-map type qos TC_C_PM
class type qos TC_C_CM_ACL
set dscp af11
policer color-blind cir 1000 cbs 10000 statistics
quit
class type qos TC_C_CM_COS
set cos 5
statistics enable
quit
end
configure terminal
interface PortA
access-group input TC_C_IP
service-policy type qos input TC_C_PM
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
| 表项 / 配置面 | `show running-config` | 回显包含：`ip access-list TC_C_IP`；`10 permit tcp any any`；`class-map type qos TC_C_CM_ACL`；`match access-group TC_C_IP`；`policy-map type qos TC_C_PM`；`class type qos TC_C_CM_ACL`；`set dscp af11`；`policer color-blind cir 1000`；`access-group input TC_C_IP`；`service-policy type qos input TC_C_PM` |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

## 5. 清理

```text
configure terminal
interface PortA
no access-group input
no service-policy type qos input
end
configure terminal
no policy-map TC_C_PM
no class-map TC_C_CM_ACL
no class-map TC_C_CM_COS
no ip access-list TC_C_IP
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
| `0010` | | | |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
