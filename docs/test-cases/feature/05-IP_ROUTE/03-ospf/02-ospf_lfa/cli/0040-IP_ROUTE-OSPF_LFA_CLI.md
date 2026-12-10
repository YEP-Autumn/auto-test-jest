# 接口角色命令在 L3 接口可配置和删除，在 L2 接口被拒绝

> 本文依据 `docs/spec/test-case-template.md` 编写，覆盖本脚本的测试用例；文档中的子用例与脚本中的 `test()` 一一对应。
> 脚本：`0040-IP_ROUTE-OSPF_LFA_CLI.test.ts`

## 1. 基本信息

- 用例编号：`0040`
- 用例标题：接口角色命令在 L3 接口可配置和删除，在 L2 接口被拒绝
- 所属特性 / 分组：`05-IP_ROUTE` / `OSPF配置` / `OSPF LFA`
- 级别 / 类型：P1 / CLI 负向
- 执行方式：自动化脚本 / 手工
- 预估耗时：约 2 分钟
- 关联：`test/feature/05-IP_ROUTE/03-ospf/02-ospf_lfa/cli/`；设计模板见 [test-case-template.md](../../../../../spec/test-case-template.md)

### 1.1 标准依据

| 标准 / RFC | 条款 | 本用例验证的要求 |
| --- | --- | --- |
| RFC 5286 | 3.5 | LFA 候选接口与受保护接口角色控制 |
| RFC 6571 | LFA 适用性 | 接口角色对 LFA 覆盖范围的影响 |
| 设备 CLI | 接口视图 LFA 命令 | 命令可配置、可删除，L2 接口被拒绝 |

### 1.2 能力前提

| 项 | 要求 | 说明 |
| --- | --- | --- |
| 设备 profile | `default` | 以 CLI 是否接受命令为准 |
| 端口形态 | 两个接口，其中 `<PortA>` 支持 `no switchport` | `<PortB>` 保持二层状态用于负向校验 |
| 拓扑后端 | 无特殊要求 | 单设备执行，不依赖邻居 |
| 软件版本 | 接受接口角色命令 | 不支持时标记 `Blocked` |

## 2. 组网与拓扑

单设备执行，无需拓扑后端。

| 设备 | 接口 | 状态 | 用途 |
| --- | --- | --- | --- |
| DUTA | `<PortA>` | 三层（`no switchport`） | 正向配置和删除接口角色命令 |
| DUTA | `<PortB>` | 二层 | 负向校验命令被拒绝 |

## 3. 预置条件

### 3.1 协议基线参数

| 参数 | 取值 | 说明 |
| --- | --- | --- |
| OSPF 进程 | 0（`router ospf`） | 同一 VRF 仅支持一个进程 |
| Area | 0 | 本用例不涉及区域间路由 |
| Network Type | point-to-point | `<PortA>` 使用点对点网络类型 |
| LFA | `fast-reroute per-prefix enable` | 配置接口角色前先使能逐前缀 LFA |

### 3.2 初始状态

- `<PortA>` 处于二层默认态，`<PortB>` 保持二层状态。
- OSPF 进程、L3 地址和 LFA 配置为空。
- 现场保留：默认清理。

## 4. 测试步骤与预期结果

### 4.1 配置

```text
configure terminal
interface <PortA>
no switchport
ip address 10.0.0.1/24
ip ospf network point-to-point
exit
router ospf
network 10.0.0.0/24 area 0
fast-reroute per-prefix enable
exit
end
```

配置接口角色：

```text
configure terminal
interface <PortA>
ip ospf fast-reroute per-prefix candidate disable
ip ospf fast-reroute per-prefix protection disable
end
```

删除接口角色：

```text
configure terminal
interface <PortA>
no ip ospf fast-reroute per-prefix candidate disable
no ip ospf fast-reroute per-prefix protection disable
end
```

L2 接口负向校验：

```text
configure terminal
interface <PortB>
ip ospf fast-reroute per-prefix candidate disable
ip ospf fast-reroute per-prefix protection disable
exit
end
```

### 4.2 观测与预期

| 观测项 | 命令 | 预期 |
| --- | --- | --- |
| 全局 LFA | `show running-config \| include fast-reroute` | 包含 `fast-reroute per-prefix enable` |
| 候选角色配置 | `show running-config \| include fast-reroute` | 包含 `ip ospf fast-reroute per-prefix candidate disable` |
| 受保护角色配置 | `show running-config \| include fast-reroute` | 包含 `ip ospf fast-reroute per-prefix protection disable` |
| 候选角色删除 | `show running-config \| include fast-reroute` | 不包含 `candidate disable` |
| 受保护角色删除 | `show running-config \| include fast-reroute` | 不包含 `protection disable` |
| L2 候选角色拒绝 | `ip ospf fast-reroute per-prefix candidate disable` | 回显包含 `L2 interface`，不产生配置 |
| L2 受保护角色拒绝 | `ip ospf fast-reroute per-prefix protection disable` | 回显包含 `L2 interface`，不产生配置 |
| 用例结论 | 全部必检项满足 | `Pass` |

## 5. 清理与恢复

```text
configure terminal
no router ospf
interface <PortA>
no ip ospf fast-reroute per-prefix candidate disable
no ip ospf fast-reroute per-prefix protection disable
no ip ospf network
no ip address
switchport
exit
end
```

清理后检查：

```text
show running-config | include fast-reroute
show running-config | include ip address
```

## 6. 备注 / 标准裁剪

| # | 项 | 说明 |
| --- | --- | --- |
| 1 | 版本差异 | 命令不可用时标记 `Blocked`，不将版本差异判为功能失败 |
| 2 | L2 限制 | 两个接口角色命令都应在二层接口被拒绝 |
| 3 | 清理要求 | 先删除 OSPF 进程，再恢复接口二层状态 |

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
| `0040` | | | |
