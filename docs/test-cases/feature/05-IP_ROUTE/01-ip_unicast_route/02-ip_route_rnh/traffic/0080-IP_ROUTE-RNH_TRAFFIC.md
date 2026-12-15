# 静态路由更新recursive-lookup host-route参数 (不存在主机路由的情况) 等 2 个子用例

## 1. 基本信息

- 用例编号：`0080`
- 用例标题：静态路由更新recursive-lookup host-route参数 (不存在主机路由的情况) 等 2 个子用例
- 所属特性 / 分组：`05-IP_ROUTE` / `01-ip_unicast_route` / `02-ip_route_rnh`
- 级别：P1
- 类型：流量

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default`；测试仪端口：StreamPort.A / StreamPort.B；表项、实例或邻居数满足用例要求 |
| 软件版本 | 支持本用例特性的软件版本，且接受 4.1 中全部命令 |
| License | 支持递归下一跳相关命令 |
| 端口数量 | 至少 2 个可配置接口 |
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

子用例 0080.1（静态路由更新recursive-lookup host-route参数 (不存在主机路由的情况)）：

DUTA：

```text
configure terminal
interface PortA
no switchport
ip address 1.1.1.1/24
exit
interface PortB
no switchport
ip address 2.2.2.1/24
exit
arp 2.2.2.100 2.2.100
ip route 99.99.99.0/24 2.2.2.100
ip route 10.10.10.0/24 99.99.99.99
end
```

子用例 0080.2（静态路由更新recursive-lookup host-route参数 (存在主机路由的情况)）：

DUTA：

```text
configure terminal
interface PortA
no switchport
ip address 1.1.1.1/24
exit
interface PortB
no switchport
ip address 2.2.2.1/24
exit
arp 2.2.2.100 2.2.100
ip route 99.99.99.0/24 2.2.2.100
ip route 99.99.99.99/32 2.2.2.100
ip route 10.10.10.0/24 99.99.99.99
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 子用例 0080.1：下发初始配置 | 按 4.1 在 DUTA 下发配置 | 所有配置命令均被接受，无错误回显 |
| 基线 | 子用例 0080.1：等待接口就绪 | DUTA：`show interface PortA` | 回显包含 `Interface current state: UP` |
| 基线 | 子用例 0080.1：等待路由安装 | DUTA：`show ip route` | 在 30s 内轮询，回显包含 `10.10.10.0/24` |
| 基线 | 子用例 0080.1：查询路由与运行配置 | DUTA：`show ip route`；`show running-config ip route` | `show ip route` 回显包含 `10.10.10.0/24`；`show running-config ip route` 回显包含 `ip route 10.10.10.0/24 99.99.99.99` |
| 发送 | 子用例 0080.1：开启抓包并发送流量（初始路由生效） | StreamPort.B 开始抓包；StreamPort.A 按 4.3 参数 STEP 发送 10 包 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面判据 |
| 触发 | 子用例 0080.1：配置 recursive-lookup host-route | DUTA：`configure terminal`；`ip route 10.10.10.0/24 99.99.99.99 recursive-lookup host-route`；`end` | 配置命令均被接受，无错误回显 |
| 观测 | 子用例 0080.1：查询路由与运行配置（主机路由不存在） | DUTA：`show running-config ip route`；`show ip route`；`show ip route database` | 运行配置回显包含 `ip route 10.10.10.0/24 99.99.99.99 recursive-lookup host-route`；`show ip route` 回显不包含 `10.10.10.0/24`；`show ip route database` 同一行包含 `10.10.10.0/24` 与 `inactive` |
| 发送 | 子用例 0080.1：开启抓包并发送流量（主机路由不存在） | StreamPort.B 开始抓包；StreamPort.A 按 4.3 参数 STEP 发送 10 包 | 匹配报文数量 = 0 个 |
| 恢复 | 子用例 0080.1：删除 recursive-lookup host-route 参数 | DUTA：`configure terminal`；`ip route 10.10.10.0/24 99.99.99.99`；`end` | 配置命令均被接受，无错误回显 |
| 观测 | 子用例 0080.1：查询路由与运行配置（删除参数后） | DUTA：`show running-config ip route`；`show ip route` | 运行配置回显包含 `ip route 10.10.10.0/24 99.99.99.99`；`show ip route` 回显包含 `10.10.10.0/24` |
| 发送 | 子用例 0080.1：开启抓包并发送流量（删除参数后） | StreamPort.B 开始抓包；StreamPort.A 按 4.3 参数 STEP 发送 10 包 | 匹配报文数量 = 10 个 |
| 清理 | 子用例 0080.1：清理并检查残留 | 按第 5 章在 DUTA 执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |
| 基线 | 子用例 0080.2：下发初始配置 | 按 4.1 在 DUTA 下发配置 | 所有配置命令均被接受，无错误回显 |
| 基线 | 子用例 0080.2：等待接口就绪 | DUTA：`show interface PortA` | 回显包含 `Interface current state: UP` |
| 基线 | 子用例 0080.2：等待路由安装 | DUTA：`show ip route` | 在 30s 内轮询，回显包含 `10.10.10.0/24` |
| 基线 | 子用例 0080.2：查询路由与运行配置 | DUTA：`show running-config ip route`；`show ip route` | 运行配置回显包含 `ip route 10.10.10.0/24 99.99.99.99`；`show ip route` 回显包含 `10.10.10.0/24` |
| 发送 | 子用例 0080.2：开启抓包并发送流量（初始路由生效） | StreamPort.B 开始抓包；StreamPort.A 按 4.3 参数 STEP 发送 10 包 | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面判据 |
| 触发 | 子用例 0080.2：配置 recursive-lookup host-route | DUTA：`configure terminal`；`ip route 10.10.10.0/24 99.99.99.99 recursive-lookup host-route`；`end` | 配置命令均被接受，无错误回显 |
| 观测 | 子用例 0080.2：查询路由与运行配置（主机路由存在） | DUTA：`show running-config ip route`；`show ip route` | 运行配置回显包含 `ip route 10.10.10.0/24 99.99.99.99 recursive-lookup host-route`；`show ip route` 回显包含 `10.10.10.0/24` |
| 发送 | 子用例 0080.2：开启抓包并发送流量（主机路由存在） | StreamPort.B 开始抓包；StreamPort.A 按 4.3 参数 STEP 发送 10 包 | 匹配报文数量 = 10 个 |
| 恢复 | 子用例 0080.2：删除 recursive-lookup host-route 参数 | DUTA：`configure terminal`；`ip route 10.10.10.0/24 99.99.99.99`；`end` | 配置命令均被接受，无错误回显 |
| 观测 | 子用例 0080.2：查询路由与运行配置（删除参数后） | DUTA：`show running-config ip route`；`show ip route` | 运行配置回显包含 `ip route 10.10.10.0/24 99.99.99.99`；`show ip route` 回显包含 `10.10.10.0/24` |
| 发送 | 子用例 0080.2：开启抓包并发送流量（删除参数后） | StreamPort.B 开始抓包；StreamPort.A 按 4.3 参数 STEP 发送 10 包 | 匹配报文数量 = 10 个 |
| 清理 | 子用例 0080.2：清理并检查残留 | 按第 5 章在 DUTA 执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.3 流量参数

- 发送方式：测试仪
- 发送端口：StreamPort.A
- 接收端口：StreamPort.B
- 报文特征（含帧长）：发送报文：Ethernet 目的 MAC DUTA 路由 MAC，源 MAC 00:00:a0:0a:00:66，类型 0x0800；IPv4 1.1.1.2 → 10.10.10.100。接收匹配报文：Ethernet 目的 MAC 00:02:00:02:01:00，源 MAC DUTA 路由 MAC；IPv4 1.1.1.2 → 10.10.10.100；帧长：显式指定字段之外按测试仪默认帧长封装
- 发送模式与速率：STEP 步进发送，每次发送 10 包
- 发送数量 / 时长：子用例 0080.1 每个检查点 STEP 发送 10 包，接收匹配数量依次为 10、0、10 个；子用例 0080.2 每个检查点 STEP 发送 10 包，接收匹配数量依次为 10、10、10 个

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | 子用例 0080.1：DUTA：`show interface PortA` | 回显包含 `Interface current state: UP` |
| 表项面 | 子用例 0080.1：DUTA：`show ip route` | 在 30s 内轮询，回显包含 `10.10.10.0/24` |
| 表项面 | 子用例 0080.1：DUTA：`show running-config ip route`；`show ip route` | 运行配置回显包含 `ip route 10.10.10.0/24 99.99.99.99`；`show ip route` 回显包含 `10.10.10.0/24` |
| 协议报文面 | 子用例 0080.1：StreamPort.B 抓包字段匹配 | 期望接收报文：Ethernet 目的 MAC 00:02:00:02:01:00，源 MAC DUTA 路由 MAC；IPv4 1.1.1.2 → 10.10.10.100 |
| 转发面 | 子用例 0080.1：StreamPort.B 抓包计数统计（初始路由生效） | 匹配报文数量 = 10 个 |
| 表项面 | 子用例 0080.1：DUTA：`show running-config ip route`；`show ip route`；`show ip route database` | 运行配置回显包含 `ip route 10.10.10.0/24 99.99.99.99 recursive-lookup host-route`；`show ip route` 回显不包含 `10.10.10.0/24`；`show ip route database` 同一行包含 `10.10.10.0/24` 与 `inactive` |
| 转发面 | 子用例 0080.1：StreamPort.B 抓包计数统计（主机路由不存在） | 匹配报文数量 = 0 个 |
| 表项面 | 子用例 0080.1：DUTA：`show running-config ip route`；`show ip route`（删除参数后） | 运行配置回显包含 `ip route 10.10.10.0/24 99.99.99.99`；`show ip route` 回显包含 `10.10.10.0/24` |
| 转发面 | 子用例 0080.1：StreamPort.B 抓包计数统计（删除参数后） | 匹配报文数量 = 10 个 |
| 恢复 / 资源面 | 子用例 0080.1：第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |
| 协议状态面 | 子用例 0080.2：DUTA：`show interface PortA` | 回显包含 `Interface current state: UP` |
| 表项面 | 子用例 0080.2：DUTA：`show ip route` | 在 30s 内轮询，回显包含 `10.10.10.0/24` |
| 表项面 | 子用例 0080.2：DUTA：`show running-config ip route`；`show ip route` | 运行配置回显包含 `ip route 10.10.10.0/24 99.99.99.99`；`show ip route` 回显包含 `10.10.10.0/24` |
| 协议报文面 | 子用例 0080.2：StreamPort.B 抓包字段匹配 | 期望接收报文：Ethernet 目的 MAC 00:02:00:02:01:00，源 MAC DUTA 路由 MAC；IPv4 1.1.1.2 → 10.10.10.100 |
| 转发面 | 子用例 0080.2：StreamPort.B 抓包计数统计（初始路由生效） | 匹配报文数量 = 10 个 |
| 表项面 | 子用例 0080.2：DUTA：`show running-config ip route`；`show ip route`（主机路由存在） | 运行配置回显包含 `ip route 10.10.10.0/24 99.99.99.99 recursive-lookup host-route`；`show ip route` 回显包含 `10.10.10.0/24` |
| 转发面 | 子用例 0080.2：StreamPort.B 抓包计数统计（主机路由存在） | 匹配报文数量 = 10 个 |
| 表项面 | 子用例 0080.2：DUTA：`show running-config ip route`；`show ip route`（删除参数后） | 运行配置回显包含 `ip route 10.10.10.0/24 99.99.99.99`；`show ip route` 回显包含 `10.10.10.0/24` |
| 转发面 | 子用例 0080.2：StreamPort.B 抓包计数统计（删除参数后） | 匹配报文数量 = 10 个 |
| 恢复 / 资源面 | 子用例 0080.2：第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

子用例 0080.1（静态路由更新recursive-lookup host-route参数 (不存在主机路由的情况)）：

DUTA：

```text
configure terminal
interface PortA
switchport
exit
interface PortB
switchport
exit
no arp 2.2.2.100
no ip route 99.99.99.0/24
no ip route 10.10.10.0/24
end
```

清理后检查：

- 在 DUTA 执行 `show running-config`，确认 4.1 与 4.2 中新增的配置对象均已删除，残留对象数 = 0。
- 清理命令返回成功，无 `% Invalid input`、`% Incomplete command` 等错误回显。

子用例 0080.2（静态路由更新recursive-lookup host-route参数 (存在主机路由的情况)）：

DUTA：

```text
configure terminal
interface PortA
switchport
exit
interface PortB
switchport
exit
no arp 2.2.2.100
no ip route 99.99.99.0/24
no ip route 99.99.99.99/32
no ip route 10.10.10.0/24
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
| 步骤：基线 / 子用例 0080.1：下发初始配置 | 所有配置命令均被接受，无错误回显 |  |  |  |
| 步骤：基线 / 子用例 0080.1：等待接口就绪 | 回显包含 `Interface current state: UP` |  |  |  |
| 步骤：基线 / 子用例 0080.1：等待路由安装 | 在 30s 内轮询，回显包含 `10.10.10.0/24` |  |  |  |
| 步骤：基线 / 子用例 0080.1：查询路由与运行配置 | `show ip route` 回显包含 `10.10.10.0/24`；`show running-config ip route` 回显包含 `ip route 10.10.10.0/24 99.99.99.99` |  |  |  |
| 步骤：发送 / 子用例 0080.1：开启抓包并发送流量（初始路由生效） | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面判据 |  |  |  |
| 步骤：触发 / 子用例 0080.1：配置 recursive-lookup host-route | 配置命令均被接受，无错误回显 |  |  |  |
| 步骤：观测 / 子用例 0080.1：查询路由与运行配置（主机路由不存在） | 运行配置回显包含 `ip route 10.10.10.0/24 99.99.99.99 recursive-lookup host-route`；`show ip route` 回显不包含 `10.10.10.0/24`；`show ip route database` 同一行包含 `10.10.10.0/24` 与 `inactive` |  |  |  |
| 步骤：发送 / 子用例 0080.1：开启抓包并发送流量（主机路由不存在） | 匹配报文数量 = 0 个 |  |  |  |
| 步骤：恢复 / 子用例 0080.1：删除 recursive-lookup host-route 参数 | 配置命令均被接受，无错误回显 |  |  |  |
| 步骤：观测 / 子用例 0080.1：查询路由与运行配置（删除参数后） | 运行配置回显包含 `ip route 10.10.10.0/24 99.99.99.99`；`show ip route` 回显包含 `10.10.10.0/24` |  |  |  |
| 步骤：发送 / 子用例 0080.1：开启抓包并发送流量（删除参数后） | 匹配报文数量 = 10 个 |  |  |  |
| 步骤：清理 / 子用例 0080.1：清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 步骤：基线 / 子用例 0080.2：下发初始配置 | 所有配置命令均被接受，无错误回显 |  |  |  |
| 步骤：基线 / 子用例 0080.2：等待接口就绪 | 回显包含 `Interface current state: UP` |  |  |  |
| 步骤：基线 / 子用例 0080.2：等待路由安装 | 在 30s 内轮询，回显包含 `10.10.10.0/24` |  |  |  |
| 步骤：基线 / 子用例 0080.2：查询路由与运行配置 | 运行配置回显包含 `ip route 10.10.10.0/24 99.99.99.99`；`show ip route` 回显包含 `10.10.10.0/24` |  |  |  |
| 步骤：发送 / 子用例 0080.2：开启抓包并发送流量（初始路由生效） | 匹配报文数量 = 10 个，报文字段满足 4.4 协议报文面判据 |  |  |  |
| 步骤：触发 / 子用例 0080.2：配置 recursive-lookup host-route | 配置命令均被接受，无错误回显 |  |  |  |
| 步骤：观测 / 子用例 0080.2：查询路由与运行配置（主机路由存在） | 运行配置回显包含 `ip route 10.10.10.0/24 99.99.99.99 recursive-lookup host-route`；`show ip route` 回显包含 `10.10.10.0/24` |  |  |  |
| 步骤：发送 / 子用例 0080.2：开启抓包并发送流量（主机路由存在） | 匹配报文数量 = 10 个 |  |  |  |
| 步骤：恢复 / 子用例 0080.2：删除 recursive-lookup host-route 参数 | 配置命令均被接受，无错误回显 |  |  |  |
| 步骤：观测 / 子用例 0080.2：查询路由与运行配置（删除参数后） | 运行配置回显包含 `ip route 10.10.10.0/24 99.99.99.99`；`show ip route` 回显包含 `10.10.10.0/24` |  |  |  |
| 步骤：发送 / 子用例 0080.2：开启抓包并发送流量（删除参数后） | 匹配报文数量 = 10 个 |  |  |  |
| 步骤：清理 / 子用例 0080.2：清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 观测：协议状态面 / 子用例 0080.1：DUTA：`show interface PortA` | 回显包含 `Interface current state: UP` |  |  |  |
| 观测：表项面 / 子用例 0080.1：DUTA：`show ip route` | 在 30s 内轮询，回显包含 `10.10.10.0/24` |  |  |  |
| 观测：表项面 / 子用例 0080.1：DUTA：`show running-config ip route`；`show ip route` | 运行配置回显包含 `ip route 10.10.10.0/24 99.99.99.99`；`show ip route` 回显包含 `10.10.10.0/24` |  |  |  |
| 观测：协议报文面 / 子用例 0080.1：StreamPort.B 抓包字段匹配 | 期望接收报文：Ethernet 目的 MAC 00:02:00:02:01:00，源 MAC DUTA 路由 MAC；IPv4 1.1.1.2 → 10.10.10.100 |  |  |  |
| 观测：转发面 / 子用例 0080.1：StreamPort.B 抓包计数统计（初始路由生效） | 匹配报文数量 = 10 个 |  |  |  |
| 观测：表项面 / 子用例 0080.1：DUTA：`show running-config ip route`；`show ip route`；`show ip route database` | 运行配置回显包含 `ip route 10.10.10.0/24 99.99.99.99 recursive-lookup host-route`；`show ip route` 回显不包含 `10.10.10.0/24`；`show ip route database` 同一行包含 `10.10.10.0/24` 与 `inactive` |  |  |  |
| 观测：转发面 / 子用例 0080.1：StreamPort.B 抓包计数统计（主机路由不存在） | 匹配报文数量 = 0 个 |  |  |  |
| 观测：表项面 / 子用例 0080.1：DUTA：`show running-config ip route`；`show ip route`（删除参数后） | 运行配置回显包含 `ip route 10.10.10.0/24 99.99.99.99`；`show ip route` 回显包含 `10.10.10.0/24` |  |  |  |
| 观测：转发面 / 子用例 0080.1：StreamPort.B 抓包计数统计（删除参数后） | 匹配报文数量 = 10 个 |  |  |  |
| 观测：恢复 / 资源面 / 子用例 0080.1：第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |  |  |  |
| 观测：协议状态面 / 子用例 0080.2：DUTA：`show interface PortA` | 回显包含 `Interface current state: UP` |  |  |  |
| 观测：表项面 / 子用例 0080.2：DUTA：`show ip route` | 在 30s 内轮询，回显包含 `10.10.10.0/24` |  |  |  |
| 观测：表项面 / 子用例 0080.2：DUTA：`show running-config ip route`；`show ip route` | 运行配置回显包含 `ip route 10.10.10.0/24 99.99.99.99`；`show ip route` 回显包含 `10.10.10.0/24` |  |  |  |
| 观测：协议报文面 / 子用例 0080.2：StreamPort.B 抓包字段匹配 | 期望接收报文：Ethernet 目的 MAC 00:02:00:02:01:00，源 MAC DUTA 路由 MAC；IPv4 1.1.1.2 → 10.10.10.100 |  |  |  |
| 观测：转发面 / 子用例 0080.2：StreamPort.B 抓包计数统计（初始路由生效） | 匹配报文数量 = 10 个 |  |  |  |
| 观测：表项面 / 子用例 0080.2：DUTA：`show running-config ip route`；`show ip route`（主机路由存在） | 运行配置回显包含 `ip route 10.10.10.0/24 99.99.99.99 recursive-lookup host-route`；`show ip route` 回显包含 `10.10.10.0/24` |  |  |  |
| 观测：转发面 / 子用例 0080.2：StreamPort.B 抓包计数统计（主机路由存在） | 匹配报文数量 = 10 个 |  |  |  |
| 观测：表项面 / 子用例 0080.2：DUTA：`show running-config ip route`；`show ip route`（删除参数后） | 运行配置回显包含 `ip route 10.10.10.0/24 99.99.99.99`；`show ip route` 回显包含 `10.10.10.0/24` |  |  |  |
| 观测：转发面 / 子用例 0080.2：StreamPort.B 抓包计数统计（删除参数后） | 匹配报文数量 = 10 个 |  |  |  |
| 观测：恢复 / 资源面 / 子用例 0080.2：第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |  |  |  |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0080.1` |  |  |  |
| `0080.2` |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
