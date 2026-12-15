# Storm Control shutdown action 字段矩阵（type × mode）

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：Storm Control shutdown action 字段矩阵（type × mode）
- 所属特性 / 分组：`03-ETHERNET` / `12-storm_control` / `01-action_shutdown`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default`；支持 Storm Control 的 level 与 pps 两种模式及 shutdown 动作 |
| 软件版本 | 支持本用例特性的软件版本，且接受 4.1 中全部命令 |
| License | 支持 Storm Control 配置命令 |
| 端口数量 | 至少 2 个可配置接口（DUTA 的 PortA 与 PortB） |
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

- 初始状态：DUT 接口处于默认二层状态；VLAN、VRF、协议进程、静态路由和隧道为空；PortA 处于 UP 且未处于 Error Disabled 状态；StreamPort.A 已按第 2 章拓扑连接；设备可通过管理网或带内口登录并进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

子用例矩阵如下，子用例按 unicast/multicast/broadcast 与 level/pps 两两组合执行：

| 子用例编号 | type | mode | 限速值 | 非限速报文目的 MAC | 限速报文目的 MAC | 端口配置命令 |
| --- | --- | --- | --- | --- | --- | --- |
| `0010.1` | unicast | level | 0.01 | ff:ff:ff:ff:ff:ff | 0.0.2 | `storm-control unicast level 0.01` |
| `0010.2` | multicast | level | 0.01 | 0.0.2 | 01:00:5e:00:00:01 | `storm-control multicast level 0.01` |
| `0010.3` | broadcast | level | 0.01 | 0.0.2 | ff:ff:ff:ff:ff:ff | `storm-control broadcast level 0.01` |
| `0010.4` | unicast | pps | 1 | ff:ff:ff:ff:ff:ff | 0.0.2 | `storm-control unicast pps 1` |
| `0010.5` | multicast | pps | 1 | 0.0.2 | 01:00:5e:00:00:01 | `storm-control multicast pps 1` |
| `0010.6` | broadcast | pps | 1 | 0.0.2 | ff:ff:ff:ff:ff:ff | `storm-control broadcast pps 1` |

以子用例 0010.1（unicast level）为例，DUTA 完整配置如下；其余子用例将端口配置命令替换为表中对应命令，`storm-control action shutdown` 保持不变：

DUTA：

```text
configure terminal
interface PortA
storm-control unicast level 0.01
storm-control action shutdown
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 下发初始配置 | 按 4.1 对当前子用例下发 DUTA 配置 | 配置命令均被接受，无错误回显 |
| 基线 | 确认接口初始状态 | DUTA：`show interface PortA` | 接口状态为 `Interface current state: UP`，回显不包含 `Error Disabled` |
| 发送 | 发送非限速报文 | StreamPort.A 按 4.3 发送非限速类型报文 | 发送完成且不触发当前限速类型 |
| 观测 | 确认非限速报文不触发 errdisable | DUTA：`show interface PortA` | 回显不包含 `Error Disabled` |
| 发送 | 发送限速类型报文 | StreamPort.A 按 4.3 发送限速类型报文 | 发送完成并触发 Storm Control shutdown 动作 |
| 观测 | 确认接口进入 errdisable | DUTA：`show interface PortA` | 接口进入 Error Disabled 状态，回显包含 `Error Disabled` |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，接口恢复 UP，无本用例残留配置 |

### 4.3 流量参数

- 发送方式：测试仪
- 发送端口：StreamPort.A
- 接收端口：无（本用例不进行抓包计数，通过 DUTA 接口状态判定）
- 报文特征（含帧长）：Ethernet 源 MAC `0.0.1`、目的 MAC 取 4.1 子用例表的非限速报文目的 MAC 与限速报文目的 MAC；IPv4 `1.1.1.1 → 2.2.2.2`；帧长按测试仪默认帧长封装
- 发送模式与速率：BURST 突发发送，突发数量 = 1000000，每突发 1 包，间隔 1ns，速率 100%；每个子用例依次发送非限速报文一组与限速报文一组
- 发送数量 / 时长：每个子用例共发送 2 组突发流，先发送非限速报文并确认接口未禁用，再发送限速报文直至接口进入 Error Disabled

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | DUTA：`show interface PortA` | 发送非限速报文前及发送后接口均为 `Interface current state: UP`；发送非限速报文后回显不包含 `Error Disabled` |
| 协议状态面 | DUTA：`show interface PortA`（发送限速报文后） | 回显包含 `Error Disabled`，接口因 Storm Control 进入错误禁用状态 |
| 表项面 | DUTA：`show running-config interface PortA` | 回显包含当前子用例的 Storm Control 类型、模式、限速值配置及 `storm-control action shutdown`；配置阶段无 `% Invalid input`、`% Incomplete command` 错误回显 |
| 恢复 / 资源面 | 第 5 章清理后检查 | `show running-config` 不含当前子用例的 Storm Control 配置，`show interface PortA` 恢复 `Interface current state: UP` |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

每个子用例清理时只删除当前子用例配置的 Storm Control 类型参数，并清除 errdisable 状态以恢复接口。

DUTA（unicast 子用例）：

```text
configure terminal
interface PortA
no storm-control unicast
no storm-control action
shutdown
no shutdown
end
```

DUTA（multicast 子用例，将 `no storm-control unicast` 替换为 `no storm-control multicast`）：

```text
configure terminal
interface PortA
no storm-control multicast
no storm-control action
shutdown
no shutdown
end
```

DUTA（broadcast 子用例，将 `no storm-control unicast` 替换为 `no storm-control broadcast`）：

```text
configure terminal
interface PortA
no storm-control broadcast
no storm-control action
shutdown
no shutdown
end
```

清理后检查：

- 在 DUTA 执行 `show running-config`，确认当前子用例新增的 Storm Control 对象均已删除，残留对象数 = 0。
- 执行 `show interface PortA`，确认接口恢复 `Interface current state: UP` 且回显不包含 `Error Disabled`。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 步骤：基线 / 下发初始配置 | 配置命令均被接受，无错误回显 | | | |
| 步骤：基线 / 确认接口初始状态 | 接口状态为 `Interface current state: UP`，回显不包含 `Error Disabled` | | | |
| 步骤：发送 / 发送非限速报文 | 发送完成且不触发当前限速类型 | | | |
| 步骤：观测 / 确认非限速报文不触发 errdisable | 回显不包含 `Error Disabled` | | | |
| 步骤：发送 / 发送限速类型报文 | 发送完成并触发 Storm Control shutdown 动作 | | | |
| 步骤：观测 / 确认接口进入 errdisable | 接口进入 Error Disabled 状态，回显包含 `Error Disabled` | | | |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，接口恢复 UP，无本用例残留配置 | | | |
| 观测：协议状态面 / DUTA：`show interface PortA` | 发送非限速报文前及发送后接口均为 `Interface current state: UP`；发送非限速报文后回显不包含 `Error Disabled` | | | |
| 观测：协议状态面 / DUTA：`show interface PortA`（发送限速报文后） | 回显包含 `Error Disabled`，接口因 Storm Control 进入错误禁用状态 | | | |
| 观测：表项面 / DUTA：`show running-config interface PortA` | 回显包含当前子用例的 Storm Control 类型、模式、限速值配置及 `storm-control action shutdown`；配置阶段无 `% Invalid input`、`% Incomplete command` 错误回显 | | | |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | `show running-config` 不含当前子用例的 Storm Control 配置，`show interface PortA` 恢复 `Interface current state: UP` | | | |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0010.1` | | | |
| `0010.2` | | | |
| `0010.3` | | | |
| `0010.4` | | | |
| `0010.5` | | | |
| `0010.6` | | | |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
