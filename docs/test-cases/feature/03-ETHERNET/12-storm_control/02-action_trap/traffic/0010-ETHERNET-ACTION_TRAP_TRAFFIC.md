# Storm Control trap action 字段矩阵（type × mode × direction）

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：Storm Control trap action 字段矩阵（type × mode × direction）
- 所属特性 / 分组：`03-ETHERNET` / `12-storm_control` / `02-action_trap`
- 级别：P1
- 类型：流量

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default`；支持 Storm Control trap 动作及 SNMP Trap 发送 |
| 软件版本 | 支持本用例特性的软件版本，且接受 4.1 中全部命令 |
| License | 支持 Storm Control 与 SNMP 配置命令 |
| 端口数量 | 至少 2 个可配置接口（DUTA 的 PortA 与 PortB） |
| 测试仪端口数量 | 2 个（StreamPort.A、StreamPort.B） |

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

StreamPort.A 向 PortA 发送触发流量的以太网报文；StreamPort.B 接 DUTA PortB，接收设备发出的 SNMP Trap 报文。

## 3. 预置条件

### 3.1 初始状态

- 初始状态：DUT 接口处于默认二层状态；VLAN、VRF、协议进程、静态路由和隧道为空；PortA 与 PortB 已按第 2 章拓扑连接且初始为 UP；测试仪 StreamPort.A 与 StreamPort.B 已连接；设备可通过管理网或带内口登录并进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

子用例矩阵如下：

| 子用例编号 | type | mode | direction | 限速值 | 发送报文目的 MAC | 期望 Trap OID | 每种子用例的 Storm Control 命令 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `0010.1` | unicast | level | Rising | 0.01 | 0.0.2 | 1.3.6.1.4.1.x.5.2.1 | `storm-control unicast level 0.01` |
| `0010.2` | unicast | level | Falling | 0.01 | 0.0.2 | 1.3.6.1.4.1.x.5.2.2 | `storm-control unicast level 0.01` |
| `0010.3` | multicast | level | Rising | 0.01 | 01:00:5e:00:00:01 | 1.3.6.1.4.1.x.5.2.1 | `storm-control multicast level 0.01` |
| `0010.4` | multicast | level | Falling | 0.01 | 01:00:5e:00:00:01 | 1.3.6.1.4.1.x.5.2.2 | `storm-control multicast level 0.01` |
| `0010.5` | broadcast | level | Rising | 0.01 | ff:ff:ff:ff:ff:ff | 1.3.6.1.4.1.x.5.2.1 | `storm-control broadcast level 0.01` |
| `0010.6` | broadcast | level | Falling | 0.01 | ff:ff:ff:ff:ff:ff | 1.3.6.1.4.1.x.5.2.2 | `storm-control broadcast level 0.01` |
| `0010.7` | unicast | pps | Rising | 1 | 0.0.2 | 1.3.6.1.4.1.x.5.2.1 | `storm-control unicast pps 1` |
| `0010.8` | unicast | pps | Falling | 1 | 0.0.2 | 1.3.6.1.4.1.x.5.2.2 | `storm-control unicast pps 1` |
| `0010.9` | multicast | pps | Rising | 1 | 01:00:5e:00:00:01 | 1.3.6.1.4.1.x.5.2.1 | `storm-control multicast pps 1` |
| `0010.10` | multicast | pps | Falling | 1 | 01:00:5e:00:00:01 | 1.3.6.1.4.1.x.5.2.2 | `storm-control multicast pps 1` |
| `0010.11` | broadcast | pps | Rising | 1 | ff:ff:ff:ff:ff:ff | 1.3.6.1.4.1.x.5.2.1 | `storm-control broadcast pps 1` |
| `0010.12` | broadcast | pps | Falling | 1 | ff:ff:ff:ff:ff:ff | 1.3.6.1.4.1.x.5.2.2 | `storm-control broadcast pps 1` |

以子用例 0010.1（unicast level Rising）为例，DUTA 完整配置如下；其余子用例按矩阵替换 Storm Control 配置命令；`direction=Falling` 的子用例还需在 SNMP 配置之后、`interface PortA` 之前下发 `storm-control event timer interval 2000`。表中 `x` 表示设备企业私有号（数字）：

DUTA：

```text
configure terminal
snmp-server enable
snmp-server community public read-only
snmp-server usm-user admin authentication md5 admin123
snmp-server notify notif1 tag trap1 trap
snmp-server target-address targ1 param parm1 1.1.1.2 taglist trap1
snmp-server target-params parm1 user admin security-model v3 message-processing v3 auth
snmp-server trap target-address 1.1.1.2 community public
interface PortA
storm-control unicast level 0.01
storm-control action trap
exit
interface PortB
no switchport
ip address 1.1.1.1/24
quit
arp 1.1.1.2 1.1.12
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 下发初始配置 | 按 4.1 对当前子用例配置 SNMP、PortA、PortB 与 Storm Control trap 动作 | 配置命令均被接受，无错误回显 |
| 基线 | 等待接口就绪 | DUTA：`show interface PortA`、`show interface PortB` | PortA 与 PortB 均回显 `Interface current state: UP` |
| 发送 | 开启抓包 | StreamPort.B 开始抓包 | 抓包会话启动并进入监听状态 |
| 发送 | 发送流量 | StreamPort.A 按 4.3 发送突发流量 | 按 100% 速率持续发送，触发 Storm Control 限速或限速恢复 |
| 等待 | 等待 Falling Trap 周期 | direction=Falling 子用例固定等待 5s | 等待期间保持抓包，等待结束后进入 Trap 检查 |
| 观测 | 校验 SNMP Trap 报文与计数 | StreamPort.B 抓包匹配 SNMP v2c 与 v3 Trap | 两种版本 SNMP Trap 各匹配 1 个报文，varbind OID 与 direction 对应 |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | SNMP、Storm Control trap 动作、端口三层配置与静态 ARP 均恢复初始状态，无本用例残留配置 |

### 4.3 流量参数

- 发送方式：测试仪
- 发送端口：StreamPort.A
- 接收端口：StreamPort.B
- 报文特征（含帧长）：发送流量为 Ethernet 源 MAC `0.0.1`、目的 MAC 取 4.1 子用例矩阵对应值，IPv4 `1.1.1.1 → 2.2.2.2`；接收匹配为 SNMP v2c 与 SNMP v3 Trap 报文，varbind OID `1.3.6.1.2.1.1.3.0` 与 `1.3.6.1.6.3.1.1.4.1.0`（Trap OID 按 direction 取 Rising 或 Falling 对应值）；帧长按测试仪默认帧长封装
- 发送模式与速率：BURST 突发发送，突发数量 = 1000000，每突发 1 包，间隔 1ns，速率 100%；Falling 子用例发送前配置恢复定时器 2000ms，发送后等待 5s
- 发送数量 / 时长：每个子用例发送 1 组突发流，接收侧对 SNMP v2c 与 v3 各校验 1 个匹配报文

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议报文面 | StreamPort.B 抓包字段匹配（SNMP v2c） | 捕获 SNMP v2c Trap 报文 1 个，varbind OID `1.3.6.1.2.1.1.3.0` 及 `1.3.6.1.6.3.1.1.4.1.0` 的值为对应 direction 的 Trap OID（Rising 以 `.5.2.1` 结尾，Falling 以 `.5.2.2` 结尾）（Rising 以 `.5.2.1` 结尾，Falling 以 `.5.2.2` 结尾，企业私有号为数字） |
| 协议报文面 | StreamPort.B 抓包字段匹配（SNMP v3） | 捕获 SNMP v3 Trap 报文 1 个，varbind OID `1.3.6.1.2.1.1.3.0` 及 `1.3.6.1.6.3.1.1.4.1.0` 的值为对应 direction 的 Trap OID（Rising 以 `.5.2.1` 结尾，Falling 以 `.5.2.2` 结尾）（Rising 以 `.5.2.1` 结尾，Falling 以 `.5.2.2` 结尾，企业私有号为数字） |
| 计数 / 告警面 | StreamPort.B 抓包计数与 SNMP Storm Control Trap 统计 | Rising 子用例 SNMP Storm Control Rising Trap OID 报文匹配数 = 1；Falling 子用例 SNMP Storm Control Falling Trap OID 报文匹配数 = 1 |
| 协议状态面 | DUTA：`show interface PortA`、`show interface PortB` | PortA 与 PortB 均回显 `Interface current state: UP`，配置命令无错误回显 |
| 恢复 / 资源面 | 第 5 章清理后检查 | `show running-config` 不含本用例的 SNMP、Storm Control 与静态 ARP 配置，残留对象数 = 0 |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

以 Falling 子用例为例，DUTA 配置清理如下；multicast/broadcast 子用例将 `no storm-control unicast` 替换为对应的 `no storm-control multicast` 或 `no storm-control broadcast`；Rising 子用例不执行首行 `no storm-control event timer interval`：

DUTA：

```text
configure terminal
no storm-control event timer interval
no snmp-server enable
no snmp-server community public
no snmp-server usm-user admin
no snmp-server notify notif1
no snmp-server trap target-address 1.1.1.2 community public
no snmp-server target-params parm1
no snmp-server target-address targ1
no arp 1.1.1.2
interface PortA
no storm-control unicast
no storm-control action
exit
interface PortB
switchport
end
```

清理后检查：

- 在 DUTA 执行 `show running-config`，确认 SNMP、Storm Control、接口三层配置与静态 ARP 对象均已删除，残留对象数 = 0。
- 执行 `show interface PortA`、`show interface PortB`，确认接口保持 UP 且无本用例配置残留。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 步骤：基线 / 下发初始配置 | 配置命令均被接受，无错误回显 | | | |
| 步骤：基线 / 等待接口就绪 | PortA 与 PortB 均回显 `Interface current state: UP` | | | |
| 步骤：发送 / 开启抓包 | 抓包会话启动并进入监听状态 | | | |
| 步骤：发送 / 发送流量 | 按 100% 速率持续发送，触发 Storm Control 限速或限速恢复 | | | |
| 步骤：等待 / 等待 Falling Trap 周期 | 等待期间保持抓包，等待结束后进入 Trap 检查 | | | |
| 步骤：观测 / 校验 SNMP Trap 报文与计数 | 两种版本 SNMP Trap 各匹配 1 个报文，varbind OID 与 direction 对应 | | | |
| 步骤：清理 / 清理并检查残留 | SNMP、Storm Control trap 动作、端口三层配置与静态 ARP 均恢复初始状态，无本用例残留配置 | | | |
| 观测：协议报文面 / StreamPort.B 抓包字段匹配（SNMP v2c） | 捕获 SNMP v2c Trap 报文 1 个，varbind OID `1.3.6.1.2.1.1.3.0` 及 `1.3.6.1.6.3.1.1.4.1.0` 的值为对应 direction 的 Trap OID（Rising 以 `.5.2.1` 结尾，Falling 以 `.5.2.2` 结尾）（Rising 以 `.5.2.1` 结尾，Falling 以 `.5.2.2` 结尾，企业私有号为数字） | | | |
| 观测：协议报文面 / StreamPort.B 抓包字段匹配（SNMP v3） | 捕获 SNMP v3 Trap 报文 1 个，varbind OID `1.3.6.1.2.1.1.3.0` 及 `1.3.6.1.6.3.1.1.4.1.0` 的值为对应 direction 的 Trap OID（Rising 以 `.5.2.1` 结尾，Falling 以 `.5.2.2` 结尾）（Rising 以 `.5.2.1` 结尾，Falling 以 `.5.2.2` 结尾，企业私有号为数字） | | | |
| 观测：计数 / 告警面 / StreamPort.B 抓包计数与 SNMP Storm Control Trap 统计 | Rising 子用例 SNMP Storm Control Rising Trap OID 报文匹配数 = 1；Falling 子用例 SNMP Storm Control Falling Trap OID 报文匹配数 = 1 | | | |
| 观测：协议状态面 / DUTA：`show interface PortA`、`show interface PortB` | PortA 与 PortB 均回显 `Interface current state: UP`，配置命令无错误回显 | | | |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | `show running-config` 不含本用例的 SNMP、Storm Control 与静态 ARP 配置，残留对象数 = 0 | | | |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0010.1` | | | |
| `0010.2` | | | |
| `0010.3` | | | |
| `0010.4` | | | |
| `0010.5` | | | |
| `0010.6` | | | |
| `0010.7` | | | |
| `0010.8` | | | |
| `0010.9` | | | |
| `0010.10` | | | |
| `0010.11` | | | |
| `0010.12` | | | |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
