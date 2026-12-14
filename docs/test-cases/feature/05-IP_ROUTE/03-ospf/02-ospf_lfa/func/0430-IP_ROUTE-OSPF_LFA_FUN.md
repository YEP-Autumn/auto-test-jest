# 双 ASBR 发布同一外部前缀时，连续两次主路径故障后切换到备用 ASBR

## 1. 基本信息

- 用例编号：`0430`
- 用例标题：双 ASBR 发布同一外部前缀时，连续两次主路径故障后切换到备用 ASBR
- 所属特性 / 分组：`05-IP_ROUTE` / `OSPF配置` / `OSPF LFA`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 按实际执行环境填写；外部路由：支持 `redistribute connected metric ... metric-type 2` |
| 软件版本 | 支持 `fast-reroute per-prefix enable` |
| License | 无 |
| 端口数量 | 每台设备 2～3 个三层接口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
+--------+                   +--------+                   +--------+
|  DUTB  |--PortC <=> PortA--|  DUTA  |--PortA <=> PortA--|  DUTC  |
+---+----+                   +---+----+                   +------+-+
    |                            |                               |
  PortB                        PortB                           PortB
    |                            |                               |
    |                            +----------------PortA-----+    |
    |                                                       |    |
  PortA                                                     |  PortB
    |                                                       |    |
+---+----+                                                +-+----+-+
|  DUTE  |                                                |  DUTD  |
+---+----+                                                +---+----+
    |                                                         |
  PortB                                                     PortC
    |                                                         |
    |                        +--------+                       |
    +----------PortB---------|  DUTF  |--PortA----------------+
                             +--------+
```

```text
|  DUTE  |                                                |  DUTD  |
```
| 链路 | 网段 | 端点地址 | 开销 |
| --- | --- | --- | --- |
| S-N2 | 10.1.3.0/24 | S=10.1.3.1，N2=10.1.3.2 | 4 |
| S-B | 10.1.4.0/24 | S=10.1.4.1，B=10.1.4.2 | 3 |
| S-N1 | 10.1.2.0/24 | S=10.1.2.1，N1=10.1.2.2 | 10 |
| N1-E | 10.2.5.0/24 | N1=10.2.5.1，E=10.2.5.2 | 5 |
| N2-B | 10.3.4.0/24 | N2=10.3.4.1，B=10.3.4.2 | 4 |
| B-F | 10.4.6.0/24 | B=10.4.6.1，F=10.4.6.2 | 1 |
| E-F | 10.5.6.0/24 | E=10.5.6.1，F=10.5.6.2 | 16 |
| Loopback0 | 主机路由 | 10.255.0.1/32 ～ 10.255.0.6/32 | 1 |
| 外部前缀 | 主机路由 | E、F 双端 `198.51.100.1/32` | Type-2，metric 20 |

## 3. 预置条件

### 3.1 初始状态

- 初始状态：接口处于默认二层状态；OSPF 进程、Loopback、L3 地址和外部分布配置为空；拓扑后端已建立并启用对应链路

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA（S）：

```text
configure terminal
interface PortA
no switchport
ip address 10.1.3.1/24
ip ospf network point-to-point
ip ospf cost 4
exit
interface PortB
no switchport
ip address 10.1.4.1/24
ip ospf network point-to-point
ip ospf cost 3
exit
interface PortC
no switchport
ip address 10.1.2.1/24
ip ospf network point-to-point
ip ospf cost 10
exit
interface loopback0
ip address 10.255.0.1/32
exit
router ospf
router-id 10.255.0.1
network 10.1.3.0/24 area 0
network 10.1.4.0/24 area 0
network 10.1.2.0/24 area 0
network 10.255.0.1/32 area 0
exit
end
```

DUTB、DUTC、DUTD 按第 2 节地址配置。DUTE（E）、DUTF（F）额外配置：

```text
interface loopback1
ip address 198.51.100.1/32
exit
router ospf
redistribute connected metric 20 metric-type 2
exit
```

全部邻居 `Full` 后，在各设备 OSPF 进程视图执行 `fast-reroute per-prefix enable`。

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 配置 | 配置生效 | `show running-config \ | include router ospf`、`show running-config \ |
| 邻居基线 | 邻居基线 | `show ip ospf neighbor` | 所有直连邻居均为 `Full` |
| 外部路由存在 | 外部路由存在 | `show ip ospf route` | 存在 `E2 198.51.100.1/32` |
| 主 ASBR 基线 | 主 ASBR 基线 | `show ip route 198.51.100.1` | 下一跳为 `10.1.4.2`（经 B/F） |
| LFA 计算 | LFA 计算 | `show ip ospf fast-reroute per-prefix` | `Calculation` 的 `runs` 大于 0 |
| 连通性基线 | 连通性基线 | `ping 198.51.100.1` | `0% packet loss` |
| 触发周期 1 | 触发周期 1 | 关闭 DUTA 的 `PortB` | 见 4.3.1 |
| 触发周期 2 | 触发周期 2 | 在周期 1 未恢复时再关闭 DUTA 的 `PortA` | 见 4.3.2 |
| 恢复链路 | 恢复链路 | 恢复 DUTA 的 `PortA`、`PortB` | 见 4.4 |
| 恢复 | 链路恢复 | 在 DUTA 的 `PortA`、`PortB` 执行 `no shutdown` | 两个直连邻居恢复 `Full` |
| 恢复 | 外部前缀回切 | `show ip route 198.51.100.1` | 下一跳回到 `10.1.4.2` |
| 恢复 | 外部路由复查 | `show ip ospf route` | 存在 `E2 198.51.100.1/32` |
| 恢复 | 转发恢复 | `ping 198.51.100.1` | `0% packet loss` |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |
| 观测 | 观测与判定 | 按 4.4 执行 | 见 4.4 判据 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | `show ip ospf neighbor` | 各周期直连邻居按链路状态为 `Full` 或断开 |
| 表项面 | `show ip ospf route`、`show ip route 198.51.100.1` | 始终存在 `E2 198.51.100.1/32`；下一跳按周期依次为 `10.1.4.2`、`10.1.3.2`、`10.1.2.2` |
| 计数 / 告警面 | `show ip ospf fast-reroute per-prefix` | `Calculation` 的 `runs` 大于 0 |
| 转发面 | `ping 198.51.100.1` | 基线、两个故障周期和恢复后丢包率均为 0% |
| 恢复 / 资源面 | 恢复链路后复查邻居与路由 | 下一跳回到 `10.1.4.2`，外部路由条目保留 |

判定规则：

- 步骤 1 至 6：配置项存在；邻居状态为 `Full`；`show ip ospf route` 存在 `E2 198.51.100.1/32`；`show ip route 198.51.100.1` 下一跳为 `10.1.4.2`；`runs` 大于 0；丢包率 = 0%。
- 步骤 7：关闭 `PortB` 后，下一跳变为 `10.1.3.2`，丢包率 = 0%。
- 步骤 8：再关闭 `PortA` 后，下一跳变为 `10.1.2.2`，`E2 198.51.100.1/32` 仍存在，丢包率 = 0%。
- 步骤 9：恢复 `PortA`、`PortB` 后，下一跳回到 `10.1.4.2`，丢包率 = 0%，且第 5 章清理检查通过。

## 5. 清理

各设备执行：

```text
configure terminal
no router ospf
interface PortA
no shutdown
no ip ospf cost
no ip ospf network
no ip address
switchport
exit
interface PortB/PortC
no shutdown
no ip ospf cost
no ip ospf network
no ip address
switchport
exit
no interface loopback0
no interface loopback1
end
```

清理后检查：

```text
show running-config | include router ospf
show running-config | include redistribute
show running-config | include fast-reroute
show ip ospf processes-count
```

- 现场保留：默认清理。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 协议状态面 | 见 4.4 判据 |  |  |  |
| 表项面 | 见 4.4 判据 |  |  |  |
| 计数 / 告警面 | 见 4.4 判据 |  |  |  |
| 转发面 | 见 4.4 判据 |  |  |  |
| 恢复 / 资源面 | 见 4.4 判据 |  |  |  |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0430` |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
