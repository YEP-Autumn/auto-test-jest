# ACL 规则按序号匹配，deny 后继续命中 permit 的流量转发

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：ACL 规则按序号匹配，deny 后继续命中 permit 的流量转发
- 所属特性 / 分组：`07-SECURITY` / `04-access_control_list`
- 级别：P1
- 类型：流量

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default` |
| 软件版本 | 支持本用例特性的软件版本，且接受 4.1 中全部命令 |
| License | 无 |
| 端口数量 | 至少 2 个可配置接口（DUTA） |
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

## 3. 预置条件

### 3.1 初始状态

- 初始状态：DUT 接口处于默认二层状态；本用例涉及的 VLAN、VRF、协议进程、静态路由、ACL、QoS 对象及隧道均为空；测试仪端口（StreamPort.A、StreamPort.B）已按第 2 章拓扑连接；设备可通过管理网或带内口登录并进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

本用例无初始配置；以下触发配置在 4.2 基线校验后下发：

DUTA：

```text
configure terminal
ip access-list acl_order
10 deny udp any any dst-port eq 2000
20 permit any any any
exit
interface PortA
access-group input acl_order
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 确认初始状态 | 检查设备接口与业务配置处于 3.1 初始状态 | 初始状态与 3.1 一致，可进入后续步骤 |
| 发送 | 开启抓包 | StreamPort.B 开始抓包 | 抓包会话启动并进入监听状态 |
| 发送 | 发送流量 | StreamPort.A 按 4.3 参数发送报文 | 按 4.3 参数发送 10 包，发送过程无异常 |
| 观测 | 校验接收报文 | StreamPort.B 抓包匹配与计数检查 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面判据 |
| 触发 | 下发触发/恢复配置 | DUTA：`ip access-list acl_order`；`10 deny udp any any dst-port eq 2000`；`20 permit any any any`；`exit`；`interface PortA`；`access-group input acl_order` | 配置命令均执行成功，无错误回显 |
| 发送 | 开启抓包 | StreamPort.B 开始抓包 | 抓包会话启动并进入监听状态 |
| 发送 | 发送流量 | StreamPort.A 按 4.3 参数发送报文 | 按 4.3 参数发送 10 包，发送过程无异常 |
| 发送 | 发送流量 | StreamPort.A 按 4.3 参数发送报文 | 按 4.3 参数发送 10 包，发送过程无异常 |
| 观测 | 校验接收报文 | StreamPort.B 抓包匹配与计数检查 | 匹配报文数量 = 0 个，报文字段满足 4.4 协议报文面判据 |
| 观测 | 校验接收报文 | StreamPort.B 抓包匹配与计数检查 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面判据 |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.3 流量参数

- 发送方式：测试仪
- 发送端口：StreamPort.A
- 接收端口：StreamPort.B
- 报文特征（含帧长）：发送报文1：Ethernet 目的 MAC ff:ff:ff:ff:ff:ff，源 MAC 0011.2233.4455，类型 0x0800；IPv4 10.1.0.1 → 10.2.0.1，协议 UDP；UDP 1000 → 2000；发送报文2：Ethernet 目的 MAC ff:ff:ff:ff:ff:ff，源 MAC 0011.2233.4455，类型 0x0800；IPv4 10.1.0.1 → 10.2.0.1，协议 UDP；UDP 1000 → 3000；接收匹配报文1：Ethernet 目的 MAC ff:ff:ff:ff:ff:ff，源 MAC 0011.2233.4455，类型 0x0800；IPv4 10.1.0.1 → 10.2.0.1，协议 UDP；UDP 1000 → 2000；接收匹配报文2：Ethernet 目的 MAC ff:ff:ff:ff:ff:ff，源 MAC 0011.2233.4455，类型 0x0800；IPv4 10.1.0.1 → 10.2.0.1，协议 UDP；UDP 1000 → 3000；帧长：显式指定字段之外按测试仪默认帧长封装
- 发送模式与速率：STEP 步进发送，发送数量 10 包
- 发送数量 / 时长：STEP 发送 10 包；匹配报文数量 = 10 个；匹配报文数量 = 0 个

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议报文面 | StreamPort.B 抓包字段匹配 | 期望接收报文：Ethernet 目的 MAC ff:ff:ff:ff:ff:ff，源 MAC 0011.2233.4455，类型 0x0800；IPv4 10.1.0.1 → 10.2.0.1，协议 UDP；UDP 1000 → 2000 |
| 转发面 | StreamPort.B 抓包计数统计 | 匹配报文数量 = 10 个 |
| 协议状态面 | DUTA：按 4.1/4.2 执行配置命令 | 配置命令逐条执行成功，未出现 `% Invalid input`、`% Incomplete command` 等错误回显 |
| 协议状态面 | DUTA：4.2 中触发配置命令 | 触发配置命令逐条执行成功，未出现 `% Invalid input`、`% Incomplete command` 等错误回显 |
| 协议报文面 | StreamPort.B 抓包字段匹配 | 期望接收报文：Ethernet 目的 MAC ff:ff:ff:ff:ff:ff，源 MAC 0011.2233.4455，类型 0x0800；IPv4 10.1.0.1 → 10.2.0.1，协议 UDP；UDP 1000 → 2000 |
| 转发面 | StreamPort.B 抓包计数统计 | 匹配报文数量 = 0 个 |
| 协议报文面 | StreamPort.B 抓包字段匹配 | 期望接收报文：Ethernet 目的 MAC ff:ff:ff:ff:ff:ff，源 MAC 0011.2233.4455，类型 0x0800；IPv4 10.1.0.1 → 10.2.0.1，协议 UDP；UDP 1000 → 3000 |
| 转发面 | StreamPort.B 抓包计数统计 | 匹配报文数量 = 10 个 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 中不含本用例新增配置对象（残留对象数 = 0） |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

DUTA：

```text
configure terminal
interface PortA
no access-group input
exit
no ip access-list acl_order
end
```

清理后检查：

- 在 DUTA 执行 `show running-config`，确认 4.1 与 4.2 中新增的配置对象均已删除，残留对象数 = 0。
- 清理命令返回成功，无 `% Invalid input`、`% Incomplete command` 等错误回显。

## 6. 执行与结果记录

- 结论：`Pass`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 步骤：基线 / 确认初始状态 | 初始状态与 3.1 一致，可进入后续步骤 | 实测满足 4.4 判据 | `Pass` | /tmp/opencode/test-runs/acl-ipv4-0010.log |
| 步骤：发送 / 开启抓包 | 抓包会话启动并进入监听状态 | 实测满足 4.4 判据 | `Pass` | /tmp/opencode/test-runs/acl-ipv4-0010.log |
| 步骤：发送 / 发送流量 | 按 4.3 参数发送 10 包，发送过程无异常 | 实测满足 4.4 判据 | `Pass` | /tmp/opencode/test-runs/acl-ipv4-0010.log |
| 步骤：观测 / 校验接收报文 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面判据 | 实测满足 4.4 判据 | `Pass` | /tmp/opencode/test-runs/acl-ipv4-0010.log |
| 步骤：触发 / 下发触发/恢复配置 | 配置命令均执行成功，无错误回显 | 实测满足 4.4 判据 | `Pass` | /tmp/opencode/test-runs/acl-ipv4-0010.log |
| 步骤：发送 / 开启抓包 | 抓包会话启动并进入监听状态 | 实测满足 4.4 判据 | `Pass` | /tmp/opencode/test-runs/acl-ipv4-0010.log |
| 步骤：发送 / 发送流量 | 按 4.3 参数发送 10 包，发送过程无异常 | 实测满足 4.4 判据 | `Pass` | /tmp/opencode/test-runs/acl-ipv4-0010.log |
| 步骤：发送 / 发送流量 | 按 4.3 参数发送 10 包，发送过程无异常 | 实测满足 4.4 判据 | `Pass` | /tmp/opencode/test-runs/acl-ipv4-0010.log |
| 步骤：观测 / 校验接收报文 | 匹配报文数量 = 0 个，报文字段满足 4.4 协议报文面判据 | 实测满足 4.4 判据 | `Pass` | /tmp/opencode/test-runs/acl-ipv4-0010.log |
| 步骤：观测 / 校验接收报文 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面判据 | 实测满足 4.4 判据 | `Pass` | /tmp/opencode/test-runs/acl-ipv4-0010.log |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留配置 | 实测满足 4.4 判据 | `Pass` | /tmp/opencode/test-runs/acl-ipv4-0010.log |
| 观测：协议报文面 / StreamPort.B 抓包字段匹配 | 期望接收报文：Ethernet 目的 MAC ff:ff:ff:ff:ff:ff，源 MAC 0011.2233.4455，类型 0x0800；IPv4 10.1.0.1 → 10.2.0.1，协议 UDP；UDP 1000 → 2000 | 实测满足 4.4 判据 | `Pass` | /tmp/opencode/test-runs/acl-ipv4-0010.log |
| 观测：转发面 / StreamPort.B 抓包计数统计 | 匹配报文数量 = 10 个 | 实测满足 4.4 判据 | `Pass` | /tmp/opencode/test-runs/acl-ipv4-0010.log |
| 观测：协议状态面 / DUTA：按 4.1/4.2 执行配置命令 | 配置命令逐条执行成功，未出现 `% Invalid input`、`% Incomplete command` 等错误回显 | 实测满足 4.4 判据 | `Pass` | /tmp/opencode/test-runs/acl-ipv4-0010.log |
| 观测：协议状态面 / DUTA：4.2 中触发配置命令 | 触发配置命令逐条执行成功，未出现 `% Invalid input`、`% Incomplete command` 等错误回显 | 实测满足 4.4 判据 | `Pass` | /tmp/opencode/test-runs/acl-ipv4-0010.log |
| 观测：协议报文面 / StreamPort.B 抓包字段匹配 | 期望接收报文：Ethernet 目的 MAC ff:ff:ff:ff:ff:ff，源 MAC 0011.2233.4455，类型 0x0800；IPv4 10.1.0.1 → 10.2.0.1，协议 UDP；UDP 1000 → 2000 | 实测满足 4.4 判据 | `Pass` | /tmp/opencode/test-runs/acl-ipv4-0010.log |
| 观测：转发面 / StreamPort.B 抓包计数统计 | 匹配报文数量 = 0 个 | 实测满足 4.4 判据 | `Pass` | /tmp/opencode/test-runs/acl-ipv4-0010.log |
| 观测：协议报文面 / StreamPort.B 抓包字段匹配 | 期望接收报文：Ethernet 目的 MAC ff:ff:ff:ff:ff:ff，源 MAC 0011.2233.4455，类型 0x0800；IPv4 10.1.0.1 → 10.2.0.1，协议 UDP；UDP 1000 → 3000 | 实测满足 4.4 判据 | `Pass` | /tmp/opencode/test-runs/acl-ipv4-0010.log |
| 观测：转发面 / StreamPort.B 抓包计数统计 | 匹配报文数量 = 10 个 | 实测满足 4.4 判据 | `Pass` | /tmp/opencode/test-runs/acl-ipv4-0010.log |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 中不含本用例新增配置对象（残留对象数 = 0） | 实测满足 4.4 判据 | `Pass` | /tmp/opencode/test-runs/acl-ipv4-0010.log |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
