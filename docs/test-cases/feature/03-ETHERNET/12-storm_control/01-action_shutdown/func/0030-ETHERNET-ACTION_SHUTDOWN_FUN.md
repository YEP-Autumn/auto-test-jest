# 关闭storm control action shutdown时，恢复接口因为storm control 的errdisable

## 1. 基本信息

- 用例编号：`0030`
- 用例标题：关闭storm control action shutdown时，恢复接口因为storm control 的errdisable
- 所属特性 / 分组：`03-ETHERNET` / `12-storm_control` / `01-action_shutdown`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default` |
| 软件版本 | 支持本用例特性的软件版本，且接受 4.1 中全部命令 |
| License | 支持shutdown 动作相关命令 |
| 端口数量 | 至少 2 个可配置接口 |
| 测试仪端口数量 | 1 个（StreamPort.A） |

## 2. 组网与拓扑

```text
                        +--------+
StreamPort.A <=> PortA--|  DUTA  |--PortB <=> StreamPort.B
                        +--------+
```

| 设备 | 接口 | 对端设备 | 对端接口 |
| --- | --- | --- | --- |
| 测试仪 | StreamPort.A | DUTA | PortA |
| DUTA | PortB | 测试仪 | StreamPort.B |


本用例只使用 StreamPort.A 向 PortA 发送流量；PortB 与 StreamPort.B 保留为拓扑端口，不参与收发。
## 3. 预置条件

### 3.1 初始状态

- 初始状态：DUT 接口处于默认二层状态；本用例涉及的 VLAN、VRF、协议进程、静态路由、ACL、QoS 对象及隧道均为空；测试仪端口（StreamPort.A、StreamPort.B）已按第 2 章拓扑连接；设备可通过管理网或带内口登录并进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
storm-control event timer interval 8000
interface PortA
storm-control unicast level 0.01
storm-control action shutdown
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 下发初始配置 | 按 4.1 在 DUTA 下发配置 | 所有配置命令均被接受，无错误回显 |
| 基线 | 等待就绪并检查 | DUTA：`show interface PortA` | 回显包含 `Interface current state: UP` |
| 发送 | 发送流量 | StreamPort.A 按 4.3 参数发送报文 | 报文按 4.3 参数发送并进入统计 |
| 观测 | 查询并校验 | DUTA：`show storm-control` | 回显包含 `OCCUR` |
| 观测 | 查询并校验 | DUTA：`show interface PortA` | 回显包含 `Error Disabled` |
| 触发 | 下发触发/恢复配置 | DUTA：`interface PortA；no storm-control action；shutdown；no shutdown` | 命令均被接受，设备进入下一观测状态 |
| 观测 | 查询并校验 | DUTA：`show interface PortA` | 回显不包含 `Error Disabled` |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.3 流量参数

- 发送方式：测试仪
- 发送端口：StreamPort.A
- 接收端口：无
- 报文特征（含帧长）：发送报文：Ethernet 目的 MAC 0.0.2，源 MAC 0.0.1；IPv4 1.1.1.1 → 2.2.2.2；帧长：显式指定字段之外按测试仪默认帧长封装
- 发送模式与速率：BURST 突发发送，突发数量 = 1000000，每突发 1 包，间隔 1ns，速率 100%，步进次数 = 1
- 发送数量 / 时长：BURST 共发送 1000000 个 burst（每 burst 1 包）

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | DUTA：`show interface PortA` | 回显包含 `Interface current state: UP` |
| 表项面 | DUTA：`show storm-control` | 回显包含 `OCCUR` |
| 协议状态面 | DUTA：`show interface PortA` | 回显包含 `Error Disabled` |
| 协议状态面 | DUTA：`show interface PortA` | 回显不包含 `Error Disabled` |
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
no storm-control event timer interval
interface PortA
no storm-control unicast
no storm-control action
shutdown
no shutdown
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
| 步骤：基线 / 等待就绪并检查 | 回显包含 `Interface current state: UP` |  |  |  |
| 步骤：发送 / 发送流量 | 报文按 4.3 参数发送并进入统计 |  |  |  |
| 步骤：观测 / 查询并校验 | 回显包含 `OCCUR` |  |  |  |
| 步骤：观测 / 查询并校验 | 回显包含 `Error Disabled` |  |  |  |
| 步骤：触发 / 下发触发/恢复配置 | 命令均被接受，设备进入下一观测状态 |  |  |  |
| 步骤：观测 / 查询并校验 | 回显不包含 `Error Disabled` |  |  |  |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 观测：协议状态面 / DUTA：`show interface PortA` | 回显包含 `Interface current state: UP` |  |  |  |
| 观测：表项面 / DUTA：`show storm-control` | 回显包含 `OCCUR` |  |  |  |
| 观测：协议状态面 / DUTA：`show interface PortA` | 回显包含 `Error Disabled` |  |  |  |
| 观测：协议状态面 / DUTA：`show interface PortA` | 回显不包含 `Error Disabled` |  |  |  |
| 观测：计数 / 告警面 / DUTA：`show logging` | 执行 4.2 与 4.4 操作期间无新增 Error 级别日志或异常告警记录 |  |  |  |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
