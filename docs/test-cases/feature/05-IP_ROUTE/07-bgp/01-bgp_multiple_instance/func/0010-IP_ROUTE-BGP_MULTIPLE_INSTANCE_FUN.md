# BGP 多实例基础场景矩阵（不同 AS / 相同 AS / EBGP）

> 本文依据 `docs/spec/test-case-template.md` 编写；文档中的子用例与脚本中的 `test.each()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0010.1 | 设备支持创建和删除多个BGP实例 | `0010-IP_ROUTE-BGP_MULTIPLE_INSTANCE_FUN.test.ts` | P1 / 功能 | |
| 0010.2 | 设备支持使用相同的AS号创建多个BGP实例 | `0010-IP_ROUTE-BGP_MULTIPLE_INSTANCE_FUN.test.ts` | P1 / 功能 | |
| 0010.3 | 测试BGP多实例支持建立EBGP | `0010-IP_ROUTE-BGP_MULTIPLE_INSTANCE_FUN.test.ts` | P1 / 功能 | |

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：BGP 多实例基础场景矩阵（不同 AS / 相同 AS / EBGP）
- 所属特性 / 分组：`05-IP_ROUTE` / `07-bgp` / `01-bgp_multiple_instance`
- 级别 / 类型：P1 / 功能
- 执行方式：自动化脚本
- 关联：`test/feature/05-IP_ROUTE/07-bgp/01-bgp_multiple_instance/func/`

### 1.1 标准依据

| 标准 / 文档 | 条款 | 本用例验证的要求 |
| --- | --- | --- |
| RFC 4271 | BGP 实例与邻居 | 同一设备多个 BGP 实例可独立建立邻居 |
| 设备配置指导 | BGP 多实例章节 | `router bgp <as> view <name>` 配置与删除 |
| 设备命令参考 | `show ip bgp view` | 各 view 的邻居状态独立显示 |

### 1.2 能力前提

| 项 | 要求 | 说明 |
| --- | --- | --- |
| 设备 profile | `default` / `mpls` | IPv4 BGP |
| 端口形态 | 两台设备，两个三层互联口 | PortA / PortC |
| 测试仪端口 | 不需要 | 纯控制面 |

## 2. 组网与拓扑

```text
                         +--------+                   +--------+
                         |        |--PortA <=> PortA--|        |
 StreamPort.A <=> PortD--|  DUTA  |                   |  DUTB  |--PortD <=> StreamPort.B
                         |        |--PortC <=> PortC--|        |
                         +--------+                   +--------+
```

本用例只使用 PortA/PortC，不使用流量仪端口。

## 3. 预置条件

- DUTA PortA `1.1.1.1/24`、PortC `2.2.2.1/24`。
- DUTB PortA `1.1.1.2/24`、PortC `2.2.2.2/24`。
- 初始无 BGP 多实例配置。

## 4. 测试步骤与预期结果

对每个 case：

1. 在 DUTA/DUTB 分别创建两个 BGP 实例（view test1/test2）。
2. 按 case 参数配置 `router bgp <as> view <name>` 与 `neighbor ... remote-as`。
3. `clear bgp view` 后等待两个 view 的邻居均 `BGP state = Established`。
4. 清理两个 view 和接口配置。

判定标准：

- 两个 BGP view 均能独立建立邻居。
- 相同 AS、不同 AS、EBGP 三种组合均符合预期。
- 清理后无 BGP 实例残留。

## 5. 清理与恢复

删除两个 view、恢复 PortA/PortC 为二层口。

## 6. 备注

- 原实现是 0010/0020/0030 三个复制脚本，现合并为 `test.each` + 参数矩阵。
- 后续 AS-path/MED/Origin 等 best-path 规则可在 `02-bgp_best_path` 扩展。

## 7. 执行结果

| 项 | 内容 |
| --- | --- |
| 执行时间 / 执行人 | |
| 结论 | 待执行 |
| 实际观测 | |
| 证据 | |
