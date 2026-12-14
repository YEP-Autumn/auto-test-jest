# time-range + ACL + QoS 组合命中后重标记并转发

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：time-range + ACL + QoS 组合命中后重标记并转发
- 所属特性 / 分组：`07-SECURITY` / `03-time_range/traffic`
- 级别：P1
- 类型：流量

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default` |
| 软件版本 | 接受本用例命令 |
| License | 无 |
| 端口数量 | 用例拓扑中的逻辑端口可用 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
 *
 *                          +--------+
 *  StreamPort.A <=> PortA--|  DUTA  |--PortB <=> StreamPort.B
 *                          +--------+
```

 *
 *                          +--------+
 *  StreamPort.A <=> PortA--|  DUTA  |--PortB <=> StreamPort.B
 *                          +--------+
单设备流量用例：StreamPort.A 发流，StreamPort.B 抓包并校验 DSCP 重标记。

## 3. 预置条件

### 3.1 初始状态

- 初始状态：接口和业务配置处于默认状态

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
time-range tr_traffic
periodic 00:00 daily to 23:59
exit
ip access-list acl_traffic
10 permit udp any any time-range tr_traffic
exit
class-map type qos cm_traffic
match access-group acl_traffic
exit
policy-map type qos pm_traffic
class type qos cm_traffic
set dscp cs3
exit
exit
interface PortA
no switchport
ip address 10.0.1.1/24
service-policy type qos input pm_traffic
exit
interface PortB
no switchport
ip address 10.0.2.1/24
exit
arp 10.0.2.10 2.2.2
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 配置 | 下发配置 | 按 4.1 执行 | 命令均被接受 |
| 观测 | `show interface PortA`、`show interface PortB` | `show interface PortA`、`show interface PortB` | 见 4.4 判据 |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 功能面 | `show interface PortA`、`show interface PortB` | 配置命令被接受，无 `% Invalid input`、`% Incomplete command` 等错误；接口 UP、ARP 就绪，10/10 报文命中 time-range + ACL + QoS 并重标记为 CS3 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

判定规则：

- 配置命令被接受，无 `% Invalid input`、`% Incomplete command` 等错误。
- 接口 UP、ARP 就绪，10/10 报文命中 time-range + ACL + QoS 并重标记为 CS3。

补充说明：

- 本用例为自有功能点体系中的场景，不绑定外部清单编号。

## 5. 清理

DUTA：

```text
configure terminal
interface PortA
no service-policy type qos input
no ip address
switchport
exit
interface PortB
no ip address
switchport
exit
no arp 10.0.2.10
no policy-map pm_traffic
no class-map cm_traffic
no ip access-list acl_traffic
no time-range tr_traffic
end
```

## 6. 执行与结果记录

- 结论：`Pass`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 功能面 | 见 4.4 判据 | 符合预期 | `Pass` | /tmp/opencode/test-runs/time-range-0010.log |
| 恢复 / 资源面 | 见 4.4 判据 | 符合预期 | `Pass` | /tmp/opencode/test-runs/time-range-0010.log |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0010` | `Pass` | 配置、观测与清理均符合预期 | /tmp/opencode/test-runs/time-range-0010.log |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
