# 支持在VLAN子接口上配置PIM-DM

## 1. 基本信息

- 用例编号：`0100`
- 用例标题：支持在VLAN子接口上配置PIM-DM
- 所属特性 / 分组：`03-ETHERNET` / `03-l3_interface` / `01-vlan_subif`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default` |
| 软件版本 | 支持本用例特性的软件版本，且接受 4.1 中全部命令 |
| License | 支持VLAN子接口相关命令 |
| 端口数量 | 至少 4 个可配置接口 |
| 测试仪端口数量 | 2 个（StreamPort.A、StreamPort.B） |

## 2. 组网与拓扑

```text
                        +--------+                   +--------+
                        |        |--PortA <=> PortA--|        |
StreamPort.A <=> PortD--|  DUTA  |                   |  DUTB  |--PortD <=> StreamPort.B
                        |        |--PortC <=> PortC--|        |
                        +--------+                   +--------+
```

| 设备 | 接口 | 对端设备 | 对端接口 |
| --- | --- | --- | --- |
| 测试仪 | StreamPort.A | DUTA | PortD |
| DUTA | PortA | DUTB | PortA |
| DUTA | PortC | DUTB | PortC |
| DUTB | PortD | 测试仪 | StreamPort.B |

## 3. 预置条件

### 3.1 初始状态

- 初始状态：DUT 接口处于默认二层状态；本用例涉及的 VLAN、VRF、协议进程、静态路由、ACL、QoS 对象及隧道均为空；测试仪端口（StreamPort.A、StreamPort.B）已按第 2 章拓扑连接；设备可通过管理网或带内口登录并进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
interface PortD
no switchport
exit
interface PortD.1
dot1q termination vid 100
ip address 11.1.1.1/24
ip pim dense-mode
exit
interface PortA
no switchport
exit
interface PortA.1
dot1q termination vid 200
ip address 12.1.1.1/24
ip pim dense-mode
end
configure terminal
ip route 22.1.1.0/24 12.1.1.2
end
```

DUTB：

```text
configure terminal
interface PortD
no switchport
exit
interface PortD.1
dot1q termination vid 100
ip address 22.1.1.2/24
ip pim dense-mode
exit
interface PortA
no switchport
exit
interface PortA.1
dot1q termination vid 200
ip address 12.1.1.2/24
ip pim dense-mode
end
configure terminal
ip route 11.1.1.0/24 12.1.1.1
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 下发初始配置 | 按 4.1 在 DUTA、DUTB 下发配置 | 所有配置命令均被接受，无错误回显 |
| 基线 | 等待就绪并检查 | DUTA：`show interface PortA.1` | 在 10s 内轮询，回显包含 `Interface current state: UP` |
| 基线 | 等待就绪并检查 | DUTA：`show interface PortD.1` | 在 10s 内轮询，回显包含 `Interface current state: UP` |
| 基线 | 查询并校验 | DUTA：`show ip pim dense-mode interface` | 回显包含 `11.1.1.1 *?PortD.1` |
| 基线 | 查询并校验 | DUTA：`show ip pim dense-mode interface` | 回显包含 `12.1.1.1 *?PortA.1` |
| 基线 | 等待就绪并检查 | DUTA：`show ip pim dense-mode neighbor` | 在 60s 内轮询，回显包含 `12.1.1.2`、`PortA.1` |
| 基线 | 等待就绪并检查 | DUTB：`show ip pim dense-mode neighbor` | 在 60s 内轮询，回显包含 `12.1.1.1`、`PortA.1` |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | DUTA：`show interface PortA.1` | 在 10s 内轮询，回显包含 `Interface current state: UP` |
| 协议状态面 | DUTA：`show interface PortD.1` | 在 10s 内轮询，回显包含 `Interface current state: UP` |
| 协议状态面 | DUTA：`show ip pim dense-mode interface` | 回显包含 `11.1.1.1 *?PortD.1` |
| 协议状态面 | DUTA：`show ip pim dense-mode interface` | 回显包含 `12.1.1.1 *?PortA.1` |
| 协议状态面 | DUTA：`show ip pim dense-mode neighbor` | 在 60s 内轮询，回显包含 `12.1.1.2`、`PortA.1` |
| 协议状态面 | DUTB：`show ip pim dense-mode neighbor` | 在 60s 内轮询，回显包含 `12.1.1.1`、`PortA.1` |
| 表项面 | DUTA、DUTB：`show running-config` | 4.1 中新增的配置对象均出现在 `show running-config` 回显中，且无错误回显 |
| 计数 / 告警面 | DUTA：`show logging` | 执行 4.2 与 4.4 操作期间无新增 Error 级别日志或异常告警记录 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

DUTA：

```text
configure terminal
no interface PortD.1
no interface PortA.1
interface PortD
switchport
exit
interface PortA
switchport
exit
no ip route 22.1.1.0/24
no ip pim rp-address 11.1.1.1
end
```

DUTB：

```text
configure terminal
no interface PortD.1
no interface PortA.1
interface PortD
switchport
exit
interface PortA
switchport
exit
no ip route 11.1.1.0/24
no ip pim rp-address 11.1.1.1
end
```

清理后检查：

- 在 DUTA、DUTB 执行 `show running-config`，确认 4.1 与 4.2 中新增的配置对象均已删除，残留对象数 = 0。
- 清理命令返回成功，无 `% Invalid input`、`% Incomplete command` 等错误回显。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 步骤：基线 / 下发初始配置 | 所有配置命令均被接受，无错误回显 |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 10s 内轮询，回显包含 `Interface current state: UP` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 10s 内轮询，回显包含 `Interface current state: UP` |  |  |  |
| 步骤：基线 / 查询并校验 | 回显包含 `11.1.1.1 *?PortD.1` |  |  |  |
| 步骤：基线 / 查询并校验 | 回显包含 `12.1.1.1 *?PortA.1` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `12.1.1.2`、`PortA.1` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `12.1.1.1`、`PortA.1` |  |  |  |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 观测：协议状态面 / DUTA：`show interface PortA.1` | 在 10s 内轮询，回显包含 `Interface current state: UP` |  |  |  |
| 观测：协议状态面 / DUTA：`show interface PortD.1` | 在 10s 内轮询，回显包含 `Interface current state: UP` |  |  |  |
| 观测：协议状态面 / DUTA：`show ip pim dense-mode interface` | 回显包含 `11.1.1.1 *?PortD.1` |  |  |  |
| 观测：协议状态面 / DUTA：`show ip pim dense-mode interface` | 回显包含 `12.1.1.1 *?PortA.1` |  |  |  |
| 观测：协议状态面 / DUTA：`show ip pim dense-mode neighbor` | 在 60s 内轮询，回显包含 `12.1.1.2`、`PortA.1` |  |  |  |
| 观测：协议状态面 / DUTB：`show ip pim dense-mode neighbor` | 在 60s 内轮询，回显包含 `12.1.1.1`、`PortA.1` |  |  |  |
| 观测：表项面 / DUTA、DUTB：`show running-config` | 4.1 中新增的配置对象均出现在 `show running-config` 回显中，且无错误回显 |  |  |  |
| 观测：计数 / 告警面 / DUTA：`show logging` | 执行 4.2 与 4.4 操作期间无新增 Error 级别日志或异常告警记录 |  |  |  |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
