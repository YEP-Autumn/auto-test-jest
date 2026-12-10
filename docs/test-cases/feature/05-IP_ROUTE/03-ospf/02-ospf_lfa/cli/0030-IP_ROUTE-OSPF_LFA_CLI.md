# OSPF LFA tie-break 命令在支持时可按类型和 index 配置，不支持时被明确拒绝

> 本文依据 `docs/spec/test-case-template.md` 编写，覆盖本脚本的测试用例；文档中的子用例与脚本中的 `test()` 一一对应。
> 脚本：`0030-IP_ROUTE-OSPF_LFA_CLI.test.ts`

## 1. 基本信息

- 用例编号：`0030`
- 用例标题：OSPF LFA tie-break 命令在支持时可按类型和 index 配置，不支持时被明确拒绝
- 所属特性 / 分组：`05-IP_ROUTE` / `OSPF配置` / `OSPF LFA`
- 级别 / 类型：P1 / CLI
- 执行方式：自动化脚本 / 手工
- 预估耗时：约 2 分钟
- 关联：`test/feature/05-IP_ROUTE/03-ospf/02-ospf_lfa/cli/`；设计模板见 [test-case-template.md](../../../../../spec/test-case-template.md)

### 1.1 标准依据

| 标准 / RFC | 条款 | 本用例验证的要求 |
| --- | --- | --- |
| RFC 5286 | 3.5、3.6 | LFA 候选选择与 tie-break 优先级 |
| RFC 6571 | LFA 适用性 | 多候选 LFA 的选路行为 |
| 设备 CLI | `fast-reroute per-prefix tie-break` | 命令语法、index 范围和配置持久化 |

### 1.2 能力前提

| 项 | 要求 | 说明 |
| --- | --- | --- |
| 设备 profile | `default` | 以 CLI 是否识别 tie-break 命令为准 |
| 端口形态 | 无特殊要求 | 本用例不依赖接口和邻居 |
| 拓扑后端 | 无特殊要求 | 单设备执行 |
| 软件版本 | 接受 tie-break 命令 | 不支持时记录 `Blocked / Not Supported`，不判功能失败 |

## 2. 组网与拓扑

单设备执行，无需拓扑后端。

| 设备 | 接口 | 用途 |
| --- | --- | --- |
| DUTA | 无 | 在 `router ospf` 视图验证 tie-break 命令 |

## 3. 预置条件

### 3.1 协议基线参数

| 参数 | 取值 | 说明 |
| --- | --- | --- |
| OSPF 进程 | 0（`router ospf`） | 同一 VRF 仅支持一个进程 |
| Area | 0 | 本用例不涉及区域间路由 |
| LFA | `fast-reroute per-prefix enable` | 配置 tie-break 前先使能逐前缀 LFA |

### 3.2 初始状态

- OSPF 进程和 LFA 配置为空。
- 现场保留：默认清理。

## 4. 测试步骤与预期结果

### 4.1 执行

先进入 OSPF 视图并使能 LFA，再用代表命令探测能力：

```text
configure terminal
router ospf
fast-reroute per-prefix enable
fast-reroute per-prefix tie-break node-protecting index 10
```

命令被接受时，先删除探测配置，再逐项配置 7 种 tie-break 类型：

```text
fast-reroute per-prefix tie-break node-protecting index 10
fast-reroute per-prefix tie-break downstream index 10
fast-reroute per-prefix tie-break downstream-path index 10
fast-reroute per-prefix tie-break primary-path index 10
fast-reroute per-prefix tie-break interface-disjoint index 10
fast-reroute per-prefix tie-break broadcast-interface-disjoint index 10
fast-reroute per-prefix tie-break secondary-path index 10
```

说明：

- `downstream-path` 在 running-config 中可能归一化为 `downstream`。
- index 20、30、255 在新镜像上异常，正例矩阵使用 index 10。
- index 边界单独验证 1、254、20、30、255 和非法值 0、256。

逐项删除后，再配置 4 种 `required` 形式：

```text
no fast-reroute per-prefix tie-break node-protecting
no fast-reroute per-prefix tie-break downstream
no fast-reroute per-prefix tie-break downstream-path
no fast-reroute per-prefix tie-break primary-path
no fast-reroute per-prefix tie-break interface-disjoint
no fast-reroute per-prefix tie-break broadcast-interface-disjoint
no fast-reroute per-prefix tie-break secondary-path

fast-reroute per-prefix tie-break node-protecting required index 80
fast-reroute per-prefix tie-break downstream required index 90
fast-reroute per-prefix tie-break downstream-path required index 100
fast-reroute per-prefix tie-break primary-path required index 110
```

删除 `required` 配置后校验 index 边界：

```text
no fast-reroute per-prefix tie-break node-protecting
no fast-reroute per-prefix tie-break downstream
no fast-reroute per-prefix tie-break downstream-path
no fast-reroute per-prefix tie-break primary-path

fast-reroute per-prefix tie-break node-protecting index 0
fast-reroute per-prefix tie-break node-protecting index 256
```

最后验证整体删除：

```text
fast-reroute per-prefix tie-break node-protecting index 10
no fast-reroute per-prefix tie-break
```

命令未被接受时，只校验代表命令被明确拒绝且无残留配置：

```text
fast-reroute per-prefix tie-break node-protecting index 10
show running-config | include tie-break
```

### 4.2 观测与预期

| 观测项 | 支持 tie-break 时 | 不支持 tie-break 时 |
| --- | --- | --- |
| 探测命令回显 | 代表命令被接受 | `% Unrecognized command` 或 `% Invalid input detected` |
| 配置回显 | 各类型和 index 写入 running-config | 命令被拒绝，不产生配置 |
| `required` 形式 | running-config 包含 `required` | 不适用 |
| `index 0` / `index 256` | 命令被拒绝 | 不适用 |
| 逐项 `no` | 对应类型从 running-config 消失 | 不适用 |
| 整体 `no` | 全部 tie-break 配置从 running-config 消失 | 不适用 |
| 配置残留 | 删除后 `show running-config \| include tie-break` 无输出 | 执行后同样无残留 |
| 守护进程异常 | 命令执行后回显 `% Cannot get reply from protocol daemon` 或 `% Protocol daemon is not running` | 记录 `Fail`，登记设备缺陷，停止后续测试 |
| index 20/30/255 | 新镜像回显 `% OSPF unknown error.` 或未写入 running-config | 记录 `Fail`，登记 index 范围缺陷 |
| 用例结论 | `Pass` | `Blocked / Not Supported` |

## 5. 清理与恢复

```text
configure terminal
router ospf
no fast-reroute per-prefix tie-break
no fast-reroute per-prefix enable
exit
end
```

清理后检查：

```text
show running-config | include tie-break
show running-config | include fast-reroute
```

## 6. 备注 / 标准裁剪

| # | 项 | 说明 |
| --- | --- | --- |
| 1 | 版本差异 | 命令不可用时标记 `Blocked / Not Supported`，不将版本差异判为功能失败 |
| 2 | 语法差异 | `required` 与 `index` 的顺序以设备帮助回显为准；本用例按标准语法下发 |
| 3 | 清理要求 | 先删除 tie-break 配置，再删除 LFA 全局使能，避免残留 |
| 4 | 实测风险 | 旧镜像执行 `tie-break node-protecting index 10` 后曾出现 `% Cannot get reply from protocol daemon` 和 `% Protocol daemon is not running`；新镜像未复现守护进程崩溃，但 index 20、30、255 异常，执行前仍需确认设备可恢复 |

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
| `0030` | | | |
