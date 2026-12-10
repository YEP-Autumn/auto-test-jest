# ASBR 外部路由汇总后只发布聚合前缀，删除汇总后恢复明细

> 本文依据 `docs/spec/test-case-template.md` 编写，覆盖本脚本的测试用例；文档中的子用例与脚本中的 `test()` 一一对应。
> 脚本：`0290-IP_ROUTE-OSPF_LFA_FUN.test.ts`

## 1. 基本信息

- 用例编号：`0290`
- 用例标题：ASBR 外部路由汇总后只发布聚合前缀，删除汇总后恢复明细
- 所属特性 / 分组：`05-IP_ROUTE` / `OSPF配置` / `OSPF LFA`
- 级别 / 类型：P1 / 功能
- 执行方式：自动化脚本 / 手工
- 预估耗时：约 3 分钟
- 关联：`test/feature/05-IP_ROUTE/03-ospf/02-ospf_lfa/func/`；设计模板见 [test-case-template.md](../../../../../spec/test-case-template.md)

### 1.1 标准依据

| 标准 / RFC | 条款 | 本用例验证的要求 |
| --- | --- | --- |
| RFC 2328 | 12.4、12.5 | 外部 LSA 与 ASBR 汇总 |
| RFC 5286 | 3.1、3.2 | 外部前缀的 LFA 适用边界 |
| 设备 CLI | `summary-address` | 外部路由聚合与明细撤销 |

### 1.2 能力前提

| 项 | 要求 | 说明 |
| --- | --- | --- |
| 设备 profile | `default` | 以 CLI 是否接受命令为准 |
| 端口形态 | 3 台设备，每台 1~2 个三层接口 | 接口需支持 `no switchport` |
| 拓扑后端 | `three_devices_topo_links_type_4` | 邻居无法 Full 时标记 `Blocked` |
| 软件版本 | 接受 `summary-address` | 不支持时标记 `Blocked` |

## 2. 组网与拓扑

```text
+--------+                   +--------+                   +--------+
|  DUTA  |--PortA <=> PortA--|  DUTB  |--PortB <=> PortB--|  DUTC  |
+--------+                   +--------+                   +--------+
```

拓扑名称 / 来源：`three_devices_topo_links_type_4`（内置拓扑）。

| 设备 | 协议角色 | 接口 | 地址 | 区域 |
| --- | --- | --- | --- | --- |
| DUTA | Area 0 内部路由器 | PortA | 10.0.12.1/24 | Area 0 |
| DUTA | Loopback0 | Loopback0 | 1.1.1.1/32 | Area 0 |
| DUTB | ABR | PortA / PortB | 10.0.12.2/24、10.0.23.1/24 | Area 0 / Area 1 |
| DUTC | ASBR | PortB | 10.0.23.2/24 | Area 1 |
| DUTC | Loopback0 | Loopback0 | 3.3.3.3/32 | Area 1 |

DUTC 发布两条 Type-2 外部路由：

- `172.16.0.0/16`
- `172.17.0.0/16`

使用 `summary-address 172.16.0.0/15` 汇总后，DUTA 只应看到 `172.16.0.0/15`。

## 3. 预置条件

### 3.1 协议基线参数

| 参数 | 取值 | 说明 |
| --- | --- | --- |
| OSPF 进程 | 0（`router ospf`） | 同一 VRF 仅支持一个进程 |
| Area | 0 / 1 | DUTB 为 ABR |
| Network Type | point-to-point | 全部互联接口使用点对点 |
| Hello / Dead | 10s / 40s | 设备默认值 |
| LFA | `fast-reroute per-prefix enable` | 三台设备均使能 |

### 3.2 初始状态

- 接口处于默认二层状态；OSPF 进程、Loopback、静态路由和 LFA 配置为空。
- 拓扑后端已建立并启用对应链路。
- 现场保留：默认清理。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTC：

```text
configure terminal
interface <PortB>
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

DUTA、DUTB 按第 2 章地址配置接口、Loopback、OSPF 区域和 LFA。DUTB 的 PortA 属于 Area 0，PortB 属于 Area 1。

### 4.2 执行顺序与预期

| 顺序 | 动作 | 命令 | 预期 |
| --- | --- | --- | --- |
| 1 | 基线检查 | `show ip ospf neighbor` | 三台设备邻居为 `Full` |
| 2 | 检查汇总路由 | `show ip ospf route` | 包含 `E2 172.16.0.0/15` |
| 3 | 检查明细撤销 | `show ip ospf route` | 不包含 `E2 172.16.0.0/16` 和 `E2 172.17.0.0/16` |
| 4 | 检查路由表 | `show ip route 172.16.0.0/15` | 下一跳为 `10.0.12.2`，via DUTB |
| 5 | 删除汇总 | DUTC `no summary-address 172.16.0.0/15` | 聚合前缀撤销 |
| 6 | 检查明细恢复 | `show ip ospf route` | 包含 `E2 172.16.0.0/16` 和 `E2 172.17.0.0/16` |
| 7 | 重新配置汇总 | DUTC `summary-address 172.16.0.0/15` | 聚合前缀恢复，明细再次撤销 |
| 8 | 清理 | 第 5 章 | 邻居、路由和配置回到基线 |

### 4.3 观测面

| 观测面 | 命令 | 判定 |
| --- | --- | --- |
| 协议状态面 | `show ip ospf neighbor` | 邻居 `Full` |
| 表项面 | `show ip ospf route` | 聚合与明细按步骤出现/消失 |
| 路由表面 | `show ip route 172.16.0.0/15` | 下一跳指向 ABR |
| 配置面 | `show running-config \| include summary-address` | 汇总命令存在/不存在符合预期 |

## 5. 清理与恢复

```text
configure terminal
no router ospf
no ip route 172.16.0.0/16 null0
no ip route 172.17.0.0/16 null0
interface <PortB>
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

## 6. 备注 / 标准裁剪

| # | 项 | 说明 |
| --- | --- | --- |
| 1 | 外部路由类型 | 使用 Type-2 外部路由，metric 固定为 20 |
| 2 | 汇总范围 | `172.16.0.0/15` 覆盖 `172.16.0.0/16` 和 `172.17.0.0/16` |
| 3 | 已知差异 | 设备若不支持 `summary-address`，标记 `Blocked`，不判功能失败 |
| 4 | 清理要求 | 先删除 OSPF 进程和静态路由，再恢复接口二层状态 |

## 7. 执行与结果记录

| 项 | 内容 |
| --- | --- |
| 执行时间 / 执行人 | |
| 结论 | `Pass` / `Fail` / `Blocked` |
| 实际观测 | |
| 证据 | |
| 关联缺陷 / 需求 | |

逐条结果（与用例编号一一对应）：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0290` | | | |
