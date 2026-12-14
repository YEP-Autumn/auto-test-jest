# ACL 与 time-range 组合到 QoS 策略并应用接口

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：ACL 与 time-range 组合到 QoS 策略并应用接口
- 所属特性 / 分组：`10-TRAFFIC_MANAGEMENT` / `01-qos`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default` |
| 软件版本 | 接受本用例命令 |
| License | 无 |
| 端口数量 | 用例拓扑中的逻辑端口可用 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

单设备 CLI 用例，无需额外拓扑；设备通过管理网或带内口登录。

## 3. 预置条件

### 3.1 初始状态

- 初始状态：相关接口、VLAN、协议进程、ACL、QoS 对象处于默认状态；设备可通过 Telnet/SSH 登录，并可进入全局配置模式

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
time-range qos_tr
periodic 08:00 daily to 18:00
exit
ip access-list qos_acl
permit tcp any any time-range qos_tr
exit
class-map type qos cm_combo
match access-group qos_acl
exit
policy-map type qos pm_combo
class type qos cm_combo
set traffic-class 3
exit
exit
interface PortA
service-policy type qos input pm_combo
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 配置 | 下发配置 | 按 4.1 执行 | 命令均被接受 |
| 观测 | 观测与判定 | 按 4.4 执行 | 见 4.4 判据 |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 功能面 | `show policy-map pm_combo` | 回显应匹配 `POLICY-MAP-NAME: pm_combo (qos) / match access-group: qos_acl / set traffic-class        : 3` |
| 功能面 | `show running-config interface PortA` | 回显应匹配 `service-policy type qos input pm_combo` |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

## 5. 清理

DUTA：

```text
configure terminal
interface PortA
no service-policy type qos input
exit
no policy-map pm_combo
no class-map cm_combo
no ip access-list qos_acl
no time-range qos_tr
end
```

- 用例结束后按第 5 章清理现场。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 功能面 | 见 4.4 判据 |  |  |  |
| 功能面 | 见 4.4 判据 |  |  |  |
| 恢复 / 资源面 | 见 4.4 判据 |  |  |  |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0010` |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
