# 同一目的网络配置两条等价静态路由时，两个下一跳均被优选形成多路径

## 1. 基本信息

- 用例编号：`0030`
- 用例标题：同一目的网络配置两条等价静态路由时，两个下一跳均被优选形成多路径
- 所属特性 / 分组：`05-IP_ROUTE` / `01-ip_unicast_route` / `01-ip_route_basic`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default`；表项、实例或邻居数满足用例要求 |
| 软件版本 | 支持本用例特性的软件版本，且接受 4.1 中全部命令 |
| License | 支持IP路由基础相关命令 |
| 端口数量 | 至少 3 个可配置接口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
+--------+                   +--------+
|        |--PortA <=> PortA--|        |
|  DUTA  |                   |  DUTB  |
|        |--PortC <=> PortC--|        |
+--------+                   +--------+
```

| 设备 | 接口 | 对端设备 | 对端接口 |
| --- | --- | --- | --- |
| DUTA | PortA | DUTB | PortA |
| DUTA | PortC | DUTB | PortC |

## 3. 预置条件

### 3.1 初始状态

- 初始状态：DUT 接口处于默认二层状态；本用例涉及的 VLAN、VRF、协议进程、静态路由、ACL、QoS 对象及隧道均为空；本用例不使用测试仪端口；设备可通过管理网或带内口登录并进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
interface PortA
no switchport
ip address 1.1.1.1/24
exit
interface PortC
no switchport
ip address 3.3.3.1/24
exit
ip route 2.2.2.0/24 1.1.1.2
ip route 2.2.2.0/24 3.3.3.2
end
```

DUTB：

```text
configure terminal
interface PortA
no switchport
ip address 1.1.1.2/24
exit
interface PortC
no switchport
ip address 3.3.3.2/24
exit
interface loopback0
ip address 2.2.2.2/32
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 下发初始配置 | 按 4.1 在 DUTA、DUTB 下发配置 | 所有配置命令均被接受，无错误回显 |
| 基线 | 等待就绪并检查 | DUTA：`show interface PortA` | 回显包含 `Interface current state: UP` |
| 基线 | 等待就绪并检查 | DUTA：`show interface PortC` | 回显包含 `Interface current state: UP` |
| 基线 | 等待就绪并检查 | DUTB：`show interface PortA` | 回显包含 `Interface current state: UP` |
| 基线 | 等待就绪并检查 | DUTB：`show interface PortC` | 回显包含 `Interface current state: UP` |
| 基线 | 等待就绪并检查 | DUTA：`show ip route` | 回显包含 `2.2.2.0/24` |
| 基线 | 查询并校验 | DUTA：`show ip route` | 回显同时包含 `via 1.1.1.2`；`via 3.3.3.2` |
| 基线 | 查询并校验 | DUTA：`ping 2.2.2.2` | 回显包含 `0% packet loss` |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | DUTA：`show interface PortA` | 回显包含 `Interface current state: UP` |
| 协议状态面 | DUTA：`show interface PortC` | 回显包含 `Interface current state: UP` |
| 协议状态面 | DUTB：`show interface PortA` | 回显包含 `Interface current state: UP` |
| 协议状态面 | DUTB：`show interface PortC` | 回显包含 `Interface current state: UP` |
| 表项面 | DUTA：`show ip route` | 回显包含 `2.2.2.0/24` |
| 表项面 | DUTA：`show ip route` | 回显同时包含 `via 1.1.1.2`；`via 3.3.3.2` |
| 转发面 | DUTA：`ping 2.2.2.2` | 回显包含 `0% packet loss` |
| 恢复 / 资源面 | 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

DUTA：

```text
configure terminal
no ip route 2.2.2.0/24 1.1.1.2
no ip route 2.2.2.0/24 3.3.3.2
interface PortA
switchport
exit
interface PortC
switchport
end
```

DUTB：

```text
configure terminal
no interface loopback0
interface PortA
switchport
exit
interface PortC
switchport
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
| 步骤：基线 / 等待就绪并检查 | 回显包含 `Interface current state: UP` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 回显包含 `Interface current state: UP` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 回显包含 `Interface current state: UP` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 回显包含 `Interface current state: UP` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 回显包含 `2.2.2.0/24` |  |  |  |
| 步骤：基线 / 查询并校验 | 回显同时包含 `via 1.1.1.2`；`via 3.3.3.2` |  |  |  |
| 步骤：基线 / 查询并校验 | 回显包含 `0% packet loss` |  |  |  |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 观测：协议状态面 / DUTA：`show interface PortA` | 回显包含 `Interface current state: UP` |  |  |  |
| 观测：协议状态面 / DUTA：`show interface PortC` | 回显包含 `Interface current state: UP` |  |  |  |
| 观测：协议状态面 / DUTB：`show interface PortA` | 回显包含 `Interface current state: UP` |  |  |  |
| 观测：协议状态面 / DUTB：`show interface PortC` | 回显包含 `Interface current state: UP` |  |  |  |
| 观测：表项面 / DUTA：`show ip route` | 回显包含 `2.2.2.0/24` |  |  |  |
| 观测：表项面 / DUTA：`show ip route` | 回显同时包含 `via 1.1.1.2`；`via 3.3.3.2` |  |  |  |
| 观测：转发面 / DUTA：`ping 2.2.2.2` | 回显包含 `0% packet loss` |  |  |  |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
