# ASBR 外部路由汇总后只发布聚合前缀，删除汇总后恢复明细

## 1. 基本信息

- 用例编号：`0290`
- 用例标题：ASBR 外部路由汇总后只发布聚合前缀，删除汇总后恢复明细
- 所属特性 / 分组：`05-IP_ROUTE` / `OSPF配置` / `OSPF LFA`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default`；拓扑后端：`three_devices_topo_links_type_4` |
| 软件版本 | 接受 `summary-address` |
| License | 无 |
| 端口数量 | 3 台设备，每台 1~2 个三层接口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
+--------+                   +--------+                   +--------+
|  DUTA  |--PortA <=> PortA--|  DUTB  |--PortB <=> PortB--|  DUTC  |
+--------+                   +--------+                   +--------+
```

拓扑名称 / 来源：`three_devices_topo_links_type_4`（内置拓扑）。
- `172.16.0.0/16`
- `172.17.0.0/16`

| 设备 | 接口 | 对端设备 | 对端接口 |
| --- | --- | --- | --- |
| DUTA | Area 0 内部路由器 | Area 0 |  |
| DUTA | Loopback0 | Area 0 |  |
| DUTB | ABR | Area 0 / Area 1 |  |
| DUTC | ASBR | Area 1 |  |
| DUTC | Loopback0 | Area 1 |  |

## 3. 预置条件

### 3.1 初始状态

- 初始状态：接口处于默认二层状态；OSPF 进程、Loopback、静态路由和 LFA 配置为空；拓扑后端已建立并启用对应链路

## 4. 测试步骤与预期结果

### 4.1 配置

```text
configure terminal
interface PortB
no switchport
ip address 10.0.23.2/24
ip ospf network point-to-point
exit
interface loopback0
ip address 3.3.3.3/32
exit
ip route 172.16.0.0/16 null0
ip route 172.17.0.0/16 null0
router ospf
network 10.0.23.0/24 area 1
network 3.3.3.3/32 area 1
redistribute static metric 20 metric-type 2
summary-address 172.16.0.0/15
fast-reroute per-prefix enable
exit
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 观测 | `show ip ospf neighbor` | 基线检查：`show ip ospf neighbor` | 三台设备邻居为 `Full` |
| 观测 | `show ip ospf route` | 检查汇总路由：`show ip ospf route` | 包含 `E2 172.16.0.0/15` |
| 观测 | `show ip ospf route` | 检查明细撤销：`show ip ospf route` | 不包含 `E2 172.16.0.0/16` 和 `E2 172.17.0.0/16` |
| 观测 | `show ip route 172.16.0.0/15` | 检查路由表：`show ip route 172.16.0.0/15` | 下一跳为 `10.0.12.2`，via DUTB |
| 基线 | DUTC `no summary-address 172.16.0.0/15` | 删除汇总：DUTC `no summary-address 172.16.0.0/15` | 聚合前缀撤销 |
| 观测 | `show ip ospf route` | 检查明细恢复：`show ip ospf route` | 包含 `E2 172.16.0.0/16` 和 `E2 172.17.0.0/16` |
| 基线 | DUTC `summary-address 172.16.0.0/15` | 重新配置汇总：DUTC `summary-address 172.16.0.0/15` | 聚合前缀恢复，明细再次撤销 |
| 基线 | 第 5 章 | 清理：第 5 章 | 邻居、路由和配置回到基线 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 表项 / 配置面 | `show running-config` | 回显包含：协议状态面：`show ip ospf neighbor`，邻居 `Full`；表项面：`show ip ospf route`，聚合与明细按步骤出现/消失；路由表面：`show ip route 172.16.0.0/15`，下一跳指向 ABR；配置面：`show running-config \，include summary-address` |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

## 5. 清理

```text
configure terminal
no router ospf
no ip route 172.16.0.0/16 null0
no ip route 172.17.0.0/16 null0
interface PortB
no shutdown
no ip ospf network
no ip address
switchport
exit
no interface loopback0
end
```

DUTA、DUTB 按各自接口和 Loopback 对称清理。

清理后检查：

```text
show running-config | include router ospf
show running-config | include summary-address
show ip ospf neighbor
```

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 表项 / 配置面 | 见 4.4 判据 | | | |
| 恢复 / 资源面 | 见 4.4 判据 | | | |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0290` | | | |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
