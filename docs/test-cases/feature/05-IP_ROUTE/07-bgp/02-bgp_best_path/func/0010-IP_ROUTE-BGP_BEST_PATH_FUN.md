# BGP 同一前缀两条路径时优选 local-preference 更高的路径

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：BGP 同一前缀两条路径时优选 local-preference 更高的路径
- 所属特性 / 分组：`05-IP_ROUTE` / `07-bgp` / `02-bgp_best_path`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default` / `mpls` 均可 |
| 软件版本 | 支持 route-map `set local-preference` |
| License | 无 |
| 端口数量 | 两台设备，至少两个三层互联口 |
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
ip address 10.0.12.1/24
exit
interface PortC
no switchport
ip address 10.0.23.1/24
exit
route-map LP200 permit 10
set local-preference 200
exit
route-map LP100 permit 10
set local-preference 100
exit
router bgp 65001
neighbor 10.0.12.2 remote-as 65002
neighbor 10.0.12.2 route-map LP200 in
neighbor 10.0.23.2 remote-as 65002
neighbor 10.0.23.2 route-map LP100 in
end
```

DUTB：

```text
configure terminal
interface PortA
no switchport
ip address 10.0.12.2/24
exit
interface PortC
no switchport
ip address 10.0.23.2/24
exit
interface loopback1
ip address 203.0.113.1/32
exit
router bgp 65002
neighbor 10.0.12.1 remote-as 65001
neighbor 10.0.23.1 remote-as 65001
network 203.0.113.1/32
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 下发初始配置 | 按 4.1 在 DUTA、DUTB 下发配置 | 所有配置命令均被接受，无错误回显 |
| 基线 | 等待就绪并检查 | DUTA：`show ip bgp neighbors 10.0.12.2` | 在 60s 内轮询，回显包含 `BGP state = Established` |
| 基线 | 等待就绪并检查 | DUTA：`show ip bgp neighbors 10.0.23.2` | 在 60s 内轮询，回显包含 `BGP state = Established` |
| 基线 | 等待就绪并检查 | DUTA：`show ip bgp 203.0.113.1/32` | 在 60s 内轮询，回显包含 `203.0.113.1/32` |
| 基线 | 查询并校验 | DUTA：`show ip bgp 203.0.113.1/32` | 回显同时包含 `10.0.12.2`；`localpref 200`；`10.0.23.2`；`localpref 100` |
| 基线 | 查询并校验 | DUTA：`show ip bgp` | 回显包含 `>`、`10.0.12.2` |
| 基线 | 查询并校验 | DUTA：`show ip bgp 203.0.113.1/32` | 回显包含 `10.0.12.2`、`localpref 200`、`best` |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | DUTA：`show ip bgp neighbors 10.0.12.2` | 在 60s 内轮询，回显包含 `BGP state = Established` |
| 协议状态面 | DUTA：`show ip bgp neighbors 10.0.23.2` | 在 60s 内轮询，回显包含 `BGP state = Established` |
| 协议状态面 | DUTA：`show ip bgp 203.0.113.1/32` | 在 60s 内轮询，回显包含 `203.0.113.1/32` |
| 协议状态面 | DUTA：`show ip bgp 203.0.113.1/32` | 回显同时包含 `10.0.12.2`；`localpref 200`；`10.0.23.2`；`localpref 100` |
| 协议状态面 | DUTA：`show ip bgp` | 回显包含 `>`、`10.0.12.2` |
| 协议状态面 | DUTA：`show ip bgp 203.0.113.1/32` | 回显包含 `10.0.12.2`、`localpref 200`、`best` |
| 表项面 | DUTA、DUTB：配置表项检查 | 4.1 中新增的配置对象已建立并写入设备运行配置/表项，无错误回显 |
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
no router bgp 65001
no route-map LP200
no route-map LP100
interface PortA
no ip address
switchport
exit
interface PortC
no ip address
switchport
end
```

DUTB：

```text
configure terminal
no router bgp 65002
no interface loopback1
interface PortA
no ip address
switchport
exit
interface PortC
no ip address
switchport
end
```

清理后检查：

- 在 DUTA、DUTB 执行 `show running-config`，确认 4.1 与 4.2 中新增的配置对象均已删除，残留对象数 = 0。
- 清理命令返回成功，无 `% Invalid input`、`% Incomplete command` 等错误回显。

## 6. 执行与结果记录

- 结论：`Pass`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 步骤：基线 / 下发初始配置 | 所有配置命令均被接受，无错误回显 | 实测满足 4.4 判据 | `Pass` |  |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `BGP state = Established` | 实测满足 4.4 判据 | `Pass` |  |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `BGP state = Established` | 实测满足 4.4 判据 | `Pass` |  |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `203.0.113.1/32` | 实测满足 4.4 判据 | `Pass` |  |
| 步骤：基线 / 查询并校验 | 回显同时包含 `10.0.12.2`；`localpref 200`；`10.0.23.2`；`localpref 100` | 实测满足 4.4 判据 | `Pass` |  |
| 步骤：基线 / 查询并校验 | 回显包含 `>`、`10.0.12.2` | 实测满足 4.4 判据 | `Pass` |  |
| 步骤：基线 / 查询并校验 | 回显包含 `10.0.12.2`、`localpref 200`、`best` | 实测满足 4.4 判据 | `Pass` |  |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留配置 | 实测满足 4.4 判据 | `Pass` |  |
| 观测：协议状态面 / DUTA：`show ip bgp neighbors 10.0.12.2` | 在 60s 内轮询，回显包含 `BGP state = Established` | 实测满足 4.4 判据 | `Pass` |  |
| 观测：协议状态面 / DUTA：`show ip bgp neighbors 10.0.23.2` | 在 60s 内轮询，回显包含 `BGP state = Established` | 实测满足 4.4 判据 | `Pass` |  |
| 观测：协议状态面 / DUTA：`show ip bgp 203.0.113.1/32` | 在 60s 内轮询，回显包含 `203.0.113.1/32` | 实测满足 4.4 判据 | `Pass` |  |
| 观测：协议状态面 / DUTA：`show ip bgp 203.0.113.1/32` | 回显同时包含 `10.0.12.2`；`localpref 200`；`10.0.23.2`；`localpref 100` | 实测满足 4.4 判据 | `Pass` |  |
| 观测：协议状态面 / DUTA：`show ip bgp` | 回显包含 `>`、`10.0.12.2` | 实测满足 4.4 判据 | `Pass` |  |
| 观测：协议状态面 / DUTA：`show ip bgp 203.0.113.1/32` | 回显包含 `10.0.12.2`、`localpref 200`、`best` | 实测满足 4.4 判据 | `Pass` |  |
| 观测：表项面 / DUTA、DUTB：配置表项检查 | 4.1 中新增的配置对象已建立并写入设备运行配置/表项，无错误回显 | 实测满足 4.4 判据 | `Pass` |  |
| 观测：计数 / 告警面 / DUTA：告警与日志检查 | 设备无新增异常告警或错误日志 | 实测满足 4.4 判据 | `Pass` |  |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） | 实测满足 4.4 判据 | `Pass` |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
