# 配置 RR 客户端后设备应反射路由并携带 originator-id 与 cluster-list

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：配置 RR 客户端后设备应反射路由并携带 originator-id 与 cluster-list
- 所属特性 / 分组：`05-IP_ROUTE` / `07-bgp` / `06-bgp_route_reflector`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default` |
| 软件版本 | Version 3.4.0.4 或更高 |
| License | 无 |
| 端口数量 | 按第 2 章拓扑配置所需三层接口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
+--------+                   +--------+                   +--------+
|        |--PortA <=> PortA--|        |--PortB <=> PortB--|        |
|  DUTA  |                   |  DUTB  |                   |  DUTC  |
+--------+                   +--------+                   +--------+
```

| 设备 | 接口 | 对端设备 | 对端接口 |
| --- | --- | --- | --- |
| DUTA | PortA | DUTB | PortA |
| DUTB | PortB | DUTC | PortB |

## 3. 预置条件

### 3.1 初始状态

- 初始状态：DUT 接口处于默认二层状态；VLAN、VRF、BGP 进程、静态路由、ACL、QoS 对象及隧道均为空；设备可通过管理网或带内口登录并进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
interface PortA
no switchport
no shutdown
ip address 10.0.12.1/24
exit
interface loopback0
ip address 203.0.113.1/32
exit
router bgp 65001
bgp router-id 1.1.1.1
neighbor 10.0.12.2 remote-as 65001
network 203.0.113.1/32
end
```

DUTB：

```text
configure terminal
interface PortA
no switchport
no shutdown
ip address 10.0.12.2/24
exit
interface PortB
no switchport
no shutdown
ip address 10.0.23.1/24
exit
router bgp 65001
bgp router-id 2.2.2.2
bgp cluster-id 2.2.2.2
neighbor 10.0.12.1 remote-as 65001
neighbor 10.0.23.2 remote-as 65001
address-family ipv4 unicast
neighbor 10.0.12.1 activate
neighbor 10.0.23.2 activate
exit-address-family
neighbor 10.0.12.1 route-reflector-client
neighbor 10.0.23.2 route-reflector-client
end
```

DUTC：

```text
configure terminal
interface PortB
no switchport
no shutdown
ip address 10.0.23.2/24
exit
ip route 10.0.12.0/24 10.0.23.1
router bgp 65001
bgp router-id 3.3.3.3
neighbor 10.0.23.1 remote-as 65001
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 下发初始配置 | 按 4.1 在 DUTA、DUTB 下发配置 | 所有配置命令均被接受，无错误回显 |
| 基线 | 等待邻居就绪 | DUTA：`show ip bgp neighbors 10.0.12.2` | 在 60s 内回显 `BGP state = Established` |
| 观测 | 执行用例观测 | DUTB：`show ip bgp neighbors 10.0.23.2`、DUTC：`show ip bgp`、DUTC：`show ip bgp 203.0.113.1/32`、DUTC：`show ip route 203.0.113.1/32` | 满足标题中的协议行为与表项结果 |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | DUTA：`show ip bgp neighbors` | 邻居状态为 `BGP state = Established` 或符合场景的预期状态 |
| 表项面 | DUTA：`show ip bgp`、`show ip route` | 路由前缀、下一跳、属性与最优标记符合标题描述 |
| 计数 / 告警面 | DUTA：`show ip bgp neighbors` | 配置命令无错误回显，`notifications` 计数不异常增长 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 清理后无残留配置对象 |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 设备能力不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

```text
configure terminal
no router bgp 65001
no ip route 10.0.12.0/24 10.0.23.1
no interface loopback0
interface PortA
no ip address
switchport
no shutdown
exit
interface PortC
no ip address
switchport
exit
end
```

清理后检查：

- 执行 `show running-config`，确认本用例新增的 BGP、路由策略、接口三层配置均已删除，残留对象数 = 0。
- 清理命令返回成功，无 `% Invalid input`、`% Incomplete command` 等错误回显。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 步骤：基线 / 下发初始配置 | 所有配置命令均被接受，无错误回显 | | | |
| 步骤：观测 / 执行用例观测 | 满足 4.4 对应观测面判据 | | | |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留配置 | | | |
| 观测：协议状态面 | 符合 4.4 协议状态面判据 | | | |
| 观测：表项面 | 符合 4.4 表项面判据 | | | |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理后无残留配置对象 | | | |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
