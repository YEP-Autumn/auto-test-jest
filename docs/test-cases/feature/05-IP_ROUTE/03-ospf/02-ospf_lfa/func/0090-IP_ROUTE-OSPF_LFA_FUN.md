# 非对称开销导致 LFA 无环条件不满足时，受保护前缀数下降并可恢复

## 1. 基本信息

- 用例编号：`0090`
- 用例标题：非对称开销导致 LFA 无环条件不满足时，受保护前缀数下降并可恢复
- 所属特性 / 分组：`05-IP_ROUTE` / `03-ospf` / `02-ospf_lfa`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default`；支持本用例所需端口与特性 |
| 软件版本 | 支持本用例特性的软件版本，且接受 4.1 中全部命令 |
| License | 无 |
| 端口数量 | 按拓扑需要 2～4 个三层接口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
+--------+                   +--------+
|  DUTA  |--PortA <=> PortA--|  DUTB  |
+--------+                   +--------+
    |                            |
  PortD                        PortB
    |                            |
  PortD                        PortB
    |                            |
+--------+                   +--------+
|  DUTD  |--PortC <=> PortC--|  DUTC  |
+--------+                   +--------+
```

| 设备 | 接口 | 对端设备 | 对端接口 |
| --- | --- | --- | --- |
| DUTA | PortA | DUTB | PortA |
| DUTB | PortB | DUTC | PortB |
| DUTD | PortC | DUTC | PortC |
| DUTD | PortD | DUTA | PortD |

## 3. 预置条件

### 3.1 初始状态

- 初始状态：DUT 接口处于默认二层状态；本用例涉及的 VLAN、VRF、协议进程、静态路由、ACL、QoS 对象及隧道均为空；测试仪端口（无）已按第 2 章拓扑连接；设备可通过管理网或带内口登录并进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
interface PortA
no switchport
ip address 10.0.12.1/24
ip ospf network point-to-point
exit
interface PortD
no switchport
ip address 10.0.41.2/24
ip ospf network point-to-point
ip ospf cost 10
exit
interface loopback0
ip address 1.1.1.1/32
exit
router ospf
network 10.0.12.0/24 area 0
network 10.0.41.0/24 area 0
network 1.1.1.1/32 area 0
fast-reroute per-prefix enable
exit
end
```

DUTB：

```text
configure terminal
interface PortA
no switchport
ip address 10.0.12.2/24
ip ospf network point-to-point
exit
interface PortB
no switchport
ip address 10.0.23.1/24
ip ospf network point-to-point
exit
interface loopback0
ip address 2.2.2.2/32
exit
router ospf
network 10.0.12.0/24 area 0
network 10.0.23.0/24 area 0
network 2.2.2.2/32 area 0
fast-reroute per-prefix enable
exit
end
```

DUTC：

```text
configure terminal
interface PortB
no switchport
ip address 10.0.23.2/24
ip ospf network point-to-point
exit
interface PortC
no switchport
ip address 10.0.34.1/24
ip ospf network point-to-point
exit
interface loopback0
ip address 3.3.3.3/32
exit
router ospf
network 10.0.23.0/24 area 0
network 10.0.34.0/24 area 0
network 3.3.3.3/32 area 0
fast-reroute per-prefix enable
exit
end
```

DUTD：

```text
configure terminal
interface PortC
no switchport
ip address 10.0.34.2/24
ip ospf network point-to-point
exit
interface PortD
no switchport
ip address 10.0.41.1/24
ip ospf network point-to-point
ip ospf cost 10
exit
interface loopback0
ip address 4.4.4.4/32
exit
router ospf
network 10.0.34.0/24 area 0
network 10.0.41.0/24 area 0
network 4.4.4.4/32 area 0
fast-reroute per-prefix enable
exit
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 下发初始配置 | 按 4.1 在 DUTA、DUTB、DUTC、DUTD 下发配置 | 所有配置命令均被接受，无错误回显 |
| 基线 | 等待就绪并检查 | DUTA：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |
| 基线 | 等待就绪并检查 | DUTB：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |
| 基线 | 等待就绪并检查 | DUTC：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |
| 基线 | 等待就绪并检查 | DUTD：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |
| 基线 | 等待就绪并检查 | DUTA：`show ip ospf route` | 在 60s 内轮询，回显包含 `3.3.3.3/32` |
| 基线 | 等待就绪并检查 | DUTA：`show ip ospf fast-reroute per-prefix` | 在 60s 内轮询，回显包含 `Protected by LFA`，且其后的保护前缀计数为大于 0 的整数 |
| 基线 | 等待就绪并检查 | DUTA：`show ip route 3.3.3.3` | 在 90s 内轮询，回显包含 `repair path: 10.0.41.1 via` |
| 基线 | 查询并校验 | DUTA：`show ip route 3.3.3.3` | 回显同时包含 `10.0.12.2,`、`via`；`repair path: 10.0.41.1 via` |
| 基线 | 记录初始保护计数 | DUTA：`show ip ospf fast-reroute per-prefix` | 回显中 `Protected by LFA` 保护前缀计数 > 0 |
| 触发 | 将 DUTD PortC 开销改为 100 | DUTD：`configure terminal；interface PortC；ip ospf cost 100；end` | 配置命令均被接受，无错误回显 |
| 观测 | 校验开销增加后保护计数下降 | DUTA：`show ip ospf fast-reroute per-prefix` | 在 40s 内以 2s 间隔轮询（最多 20 次），回显中 `Protected by LFA` 保护前缀计数低于初始基线 |
| 基线 | 等待就绪并检查 | DUTA：`show ip route 3.3.3.3` | 在 90s 内轮询，回显不包含 `repair path:` |
| 基线 | 查询并校验 | DUTA：`show ip route 3.3.3.3` | 回显同时包含 `10.0.12.2,`、`via` |
| 基线 | 查询并校验 | DUTA：`show ip route 3.3.3.3` | 回显不包含 `repair path:` |
| 恢复 | 恢复 DUTD PortC 开销为 1 | DUTD：`configure terminal；interface PortC；ip ospf cost 1；end` | 配置命令均被接受，无错误回显 |
| 观测 | 校验开销恢复后保护计数回升 | DUTA：`show ip ospf fast-reroute per-prefix` | 在 40s 内以 2s 间隔轮询（最多 20 次），回显中 `Protected by LFA` 保护前缀计数回升至不低于初始基线 |
| 基线 | 等待就绪并检查 | DUTA：`show ip route 3.3.3.3` | 在 90s 内轮询，回显包含 `repair path: 10.0.41.1 via` |
| 基线 | 查询并校验 | DUTA：`show ip route 3.3.3.3` | 回显同时包含 `10.0.12.2,`、`via`；`repair path: 10.0.41.1 via` |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | DUTA：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |
| 协议状态面 | DUTB：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |
| 协议状态面 | DUTC：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |
| 协议状态面 | DUTD：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |
| 协议状态面 | DUTA：`show ip ospf route` | 在 60s 内轮询，回显包含 `3.3.3.3/32` |
| 协议状态面 | DUTA：`show ip ospf fast-reroute per-prefix` | 在 60s 内轮询，回显包含 `Protected by LFA`，且其后的保护前缀计数为大于 0 的整数 |
| 表项面 | DUTA：`show ip route 3.3.3.3` | 在 90s 内轮询，回显包含 `repair path: 10.0.41.1 via` |
| 表项面 | DUTA：`show ip route 3.3.3.3` | 回显同时包含 `10.0.12.2,`、`via`；`repair path: 10.0.41.1 via` |
| 协议状态面 | DUTA：`show ip ospf fast-reroute per-prefix` | 初始 `Protected by LFA` 保护前缀计数 > 0；DUTD 将 PortC 开销改为 100 后 40s 内计数低于初始基线；恢复开销为 1 后 40s 内计数回升至不低于初始基线 |
| 协议状态面 | DUTD：`configure terminal；interface PortC；ip ospf cost 100；end` | 配置命令均被接受，无错误回显 |
| 表项面 | DUTA：`show ip route 3.3.3.3` | 在 90s 内轮询，回显不包含 `repair path:` |
| 表项面 | DUTA：`show ip route 3.3.3.3` | 回显同时包含 `10.0.12.2,`、`via` |
| 表项面 | DUTA：`show ip route 3.3.3.3` | 回显不包含 `repair path:` |
| 协议状态面 | DUTD：`configure terminal；interface PortC；ip ospf cost 1；end` | 配置命令均被接受，无错误回显 |
| 计数 / 告警面 | DUTA：告警与日志检查 | 设备无新增异常告警或错误日志 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

DUTA：

```text
configure terminal
no router ospf
interface PortA
no shutdown
no ip ospf network
no ip address
switchport
exit
interface PortD
no shutdown
no ip ospf cost
no ip ospf network
no ip address
switchport
exit
no interface loopback0
end
```

DUTB：

```text
configure terminal
no router ospf
interface PortA
no shutdown
no ip ospf network
no ip address
switchport
exit
interface PortB
no shutdown
no ip ospf network
no ip address
switchport
exit
no interface loopback0
end
```

DUTC：

```text
configure terminal
no router ospf
interface PortB
no shutdown
no ip ospf network
no ip address
switchport
exit
interface PortC
no shutdown
no ip ospf network
no ip address
switchport
exit
no interface loopback0
end
```

DUTD：

```text
configure terminal
no router ospf
interface PortC
no shutdown
no ip ospf cost
no ip ospf network
no ip address
switchport
exit
interface PortD
no shutdown
no ip ospf cost
no ip ospf network
no ip address
switchport
exit
no interface loopback0
end
```

清理后检查：

- 在 DUTA、DUTB、DUTC、DUTD 执行 `show running-config`，确认 4.1 与 4.2 中新增的配置对象均已删除，残留对象数 = 0。
- 清理命令返回成功，无 `% Invalid input`、`% Incomplete command` 等错误回显。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 步骤：基线 / 下发初始配置 | 所有配置命令均被接受，无错误回显 |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `Full` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `Full` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `Full` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `Full` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `3.3.3.3/32` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `Protected by LFA`，且其后的保护前缀计数为大于 0 的整数 |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `repair path: 10.0.41.1 via` |  |  |  |
| 步骤：基线 / 查询并校验 | 回显同时包含 `10.0.12.2,`、`via`；`repair path: 10.0.41.1 via` |  |  |  |
| 步骤：基线 / 记录初始保护计数 | 回显中 `Protected by LFA` 保护前缀计数 > 0 |  |  |  |
| 步骤：触发 / 将 DUTD PortC 开销改为 100 | 配置命令均被接受，无错误回显 |  |  |  |
| 步骤：观测 / 校验开销增加后保护计数下降 | 在 40s 内以 2s 间隔轮询（最多 20 次），回显中 `Protected by LFA` 保护前缀计数低于初始基线 |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 90s 内轮询，回显不包含 `repair path:` |  |  |  |
| 步骤：基线 / 查询并校验 | 回显同时包含 `10.0.12.2,`、`via` |  |  |  |
| 步骤：基线 / 查询并校验 | 回显不包含 `repair path:` |  |  |  |
| 步骤：恢复 / 恢复 DUTD PortC 开销为 1 | 配置命令均被接受，无错误回显 |  |  |  |
| 步骤：观测 / 校验开销恢复后保护计数回升 | 在 40s 内以 2s 间隔轮询（最多 20 次），回显中 `Protected by LFA` 保护前缀计数回升至不低于初始基线 |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 90s 内轮询，回显包含 `repair path: 10.0.41.1 via` |  |  |  |
| 步骤：基线 / 查询并校验 | 回显同时包含 `10.0.12.2,`、`via`；`repair path: 10.0.41.1 via` |  |  |  |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 观测：协议状态面 / DUTA：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |  |  |  |
| 观测：协议状态面 / DUTB：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |  |  |  |
| 观测：协议状态面 / DUTC：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |  |  |  |
| 观测：协议状态面 / DUTD：`show ip ospf neighbor` | 在 90s 内轮询，回显包含 `Full` |  |  |  |
| 观测：协议状态面 / DUTA：`show ip ospf route` | 在 60s 内轮询，回显包含 `3.3.3.3/32` |  |  |  |
| 观测：协议状态面 / DUTA：`show ip ospf fast-reroute per-prefix` | 在 60s 内轮询，回显包含 `Protected by LFA`，且其后的保护前缀计数为大于 0 的整数 |  |  |  |
| 观测：表项面 / DUTA：`show ip route 3.3.3.3` | 在 90s 内轮询，回显包含 `repair path: 10.0.41.1 via` |  |  |  |
| 观测：表项面 / DUTA：`show ip route 3.3.3.3` | 回显同时包含 `10.0.12.2,`、`via`；`repair path: 10.0.41.1 via` |  |  |  |
| 观测：协议状态面 / DUTA：`show ip ospf fast-reroute per-prefix` | 初始 `Protected by LFA` 保护前缀计数 > 0；DUTD 将 PortC 开销改为 100 后 40s 内计数低于初始基线；恢复开销为 1 后 40s 内计数回升至不低于初始基线 |  |  |  |
| 观测：协议状态面 / DUTD：`configure terminal；interface PortC；ip ospf cost 100；end` | 配置命令均被接受，无错误回显 |  |  |  |
| 观测：表项面 / DUTA：`show ip route 3.3.3.3` | 在 90s 内轮询，回显不包含 `repair path:` |  |  |  |
| 观测：表项面 / DUTA：`show ip route 3.3.3.3` | 回显同时包含 `10.0.12.2,`、`via` |  |  |  |
| 观测：表项面 / DUTA：`show ip route 3.3.3.3` | 回显不包含 `repair path:` |  |  |  |
| 观测：协议状态面 / DUTD：`configure terminal；interface PortC；ip ospf cost 1；end` | 配置命令均被接受，无错误回显 |  |  |  |
| 观测：计数 / 告警面 / DUTA：告警与日志检查 | 设备无新增异常告警或错误日志 |  |  |  |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
