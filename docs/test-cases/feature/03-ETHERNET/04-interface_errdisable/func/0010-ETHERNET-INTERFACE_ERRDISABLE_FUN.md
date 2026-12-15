# 风暴控制触发接口进入 Error Disabled 状态

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：风暴控制触发接口进入 Error Disabled 状态
- 所属特性 / 分组：`03-ETHERNET` / `04-interface_errdisable`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default` |
| 软件版本 | 支持本用例特性的软件版本，且接受 4.1 中全部命令 |
| License | 无 |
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
errdisable recovery reason storm-control
errdisable recovery interval 30
interface PortA
storm-control unicast level 0.01
storm-control action shutdown
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 下发初始配置 | 按 4.1 在 DUTA 下发配置 | 所有配置命令均被接受，无错误回显 |
| 基线 | 等待就绪并检查 | DUTA：`show interface PortA` | 在 10s 内轮询，回显包含 `Interface current state: UP` |
| 发送 | 发送流量 | StreamPort.A 按 4.3 参数发送报文 | 报文按 4.3 参数发送并进入统计 |
| 观测 | 停止流量发送 | 停止 StreamPort.A 发送 | 流量发送停止，设备进入风暴控制后续状态检查 |
| 观测 | 查询并校验 | DUTA：`show interface PortA` | 回显包含 `Error Disabled` |
| 观测 | 查询并校验 | DUTA：`show errdisable recovery` | 回显中 `storm-control` 行状态为 `Enabled` |
| 等待 | 固定等待 | 等待 35s | 发送停止后等待 35s，等待结束后检查接口 errdisable 状态恢复情况 |
| 观测 | 等待就绪并检查 | DUTA：`show interface PortA` | 在 20s 内轮询，回显包含 `Interface current state: UP` |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.3 流量参数

- 发送方式：测试仪
- 发送端口：StreamPort.A
- 接收端口：无
- 报文特征（含帧长）：发送报文：Ethernet 目的 MAC 0.0.2，源 MAC 0.0.1；IPv4 1.1.1.1 → 2.2.2.2；帧长：显式指定字段之外按测试仪默认帧长封装
- 发送模式与速率：BURST 突发发送，突发数量 = 1000000，每突发 1 包，间隔 1ns，速率 100%，步进次数 = 1
- 发送数量 / 时长：BURST 共发送 1000000 个 burst（每 burst 1 包）；发送停止后等待 35s

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | DUTA：`show interface PortA` | 在 10s 内轮询，回显包含 `Interface current state: UP` |
| 协议状态面 | DUTA：`show interface PortA` | 回显包含 `Error Disabled` |
| 表项面 | DUTA：`show errdisable recovery` | 回显中 `storm-control` 行状态为 `Enabled` |
| 协议状态面 | DUTA：`show interface PortA` | 在 20s 内轮询，回显包含 `Interface current state: UP` |
| 恢复 / 资源面 | 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

DUTA：

```text
configure terminal
interface PortA
no storm-control unicast
no storm-control action
exit
no errdisable recovery reason storm-control
no errdisable recovery interval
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
| 步骤：基线 / 等待就绪并检查 | 在 10s 内轮询，回显包含 `Interface current state: UP` |  |  |  |
| 步骤：发送 / 发送流量 | 报文按 4.3 参数发送并进入统计 |  |  |  |
| 步骤：观测 / 停止流量发送 | 流量发送停止，设备进入风暴控制后续状态检查 |  |  |  |
| 步骤：观测 / 查询并校验 | 回显包含 `Error Disabled` |  |  |  |
| 步骤：观测 / 查询并校验 | 回显中 `storm-control` 行状态为 `Enabled` |  |  |  |
| 步骤：等待 / 固定等待 | 发送停止后等待 35s，等待结束后检查接口 errdisable 状态恢复情况 |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 20s 内轮询，回显包含 `Interface current state: UP` |  |  |  |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 观测：协议状态面 / DUTA：`show interface PortA` | 在 10s 内轮询，回显包含 `Interface current state: UP` |  |  |  |
| 观测：协议状态面 / DUTA：`show interface PortA` | 回显包含 `Error Disabled` |  |  |  |
| 观测：表项面 / DUTA：`show errdisable recovery` | 回显中 `storm-control` 行状态为 `Enabled` |  |  |  |
| 观测：协议状态面 / DUTA：`show interface PortA` | 在 20s 内轮询，回显包含 `Interface current state: UP` |  |  |  |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
