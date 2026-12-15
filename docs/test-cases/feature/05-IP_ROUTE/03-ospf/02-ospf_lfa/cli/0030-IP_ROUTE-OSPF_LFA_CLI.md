# OSPF LFA tie-break 命令在支持时可按类型和 index 配置，不支持时被明确拒绝

## 1. 基本信息

- 用例编号：`0030`
- 用例标题：OSPF LFA tie-break 命令在支持时可按类型和 index 配置，不支持时被明确拒绝
- 所属特性 / 分组：`05-IP_ROUTE` / `03-ospf` / `02-ospf_lfa`
- 级别：P1
- 类型：CLI

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default`；无特殊拓扑后端要求 |
| 软件版本 | 支持 OSPF 进程配置与 `fast-reroute per-prefix` 命令；接受或明确拒绝 tie-break 命令 |
| License | 无 |
| 端口数量 | 无特殊要求 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

单设备 CLI 用例，无需额外拓扑；设备通过管理网或带内口登录。

## 3. 预置条件

### 3.1 初始状态

- 初始状态：DUT 接口处于默认二层状态；本用例涉及的 VLAN、VRF、协议进程、静态路由、ACL、QoS 对象及隧道均为空；本用例不使用测试仪端口；设备可通过管理网或带内口登录并进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

本用例不预置业务配置；执行阶段在 DUTA 临时进入 `router ospf` 进程视图使能 `fast-reroute per-prefix enable` 并执行 tie-break 命令探测、类型与 index 校验，结束后删除临时使能并由第 5 章删除 OSPF 进程。

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 确认初始状态 | 检查设备接口与业务配置处于 3.1 初始状态 | 初始状态与 3.1 初始状态一致 |
| 基线 | 进入 OSPF 进程并探测 tie-break 支持 | DUTA：`configure terminal`；`router ospf`；`fast-reroute per-prefix enable`；`fast-reroute per-prefix tie-break node-protecting index 10` | 命令回显不包含 `Protocol daemon is not running` 与 `Cannot get reply from protocol daemon`；若命令被接受，进入后续类型、required 与 index 校验；若回显包含 `Unrecognized command` 或 `Invalid input detected`，则执行 `show running-config \| include tie-break` 确认回显不包含 `tie-break`，并删除 `fast-reroute per-prefix enable` 后结束（能力不支持分支） |
| 基线 | 删除探测配置 | DUTA：`no fast-reroute per-prefix tie-break node-protecting` | 命令被接受，无 `% Invalid input` 或 `% Incomplete command` 回显（支持分支） |
| 观测 | 逐项配置并删除 7 种 tie-break 类型 | DUTA：依次执行 `fast-reroute per-prefix tie-break node-protecting index 10`、`fast-reroute per-prefix tie-break downstream index 10`、`fast-reroute per-prefix tie-break downstream-path index 10`、`fast-reroute per-prefix tie-break primary-path index 10`、`fast-reroute per-prefix tie-break interface-disjoint index 10`、`fast-reroute per-prefix tie-break broadcast-interface-disjoint index 10`、`fast-reroute per-prefix tie-break secondary-path index 10`；每次配置后执行 `show running-config \| include tie-break`；随后依次执行 `no fast-reroute per-prefix tie-break node-protecting`、`no fast-reroute per-prefix tie-break downstream`、`no fast-reroute per-prefix tie-break downstream-path`、`no fast-reroute per-prefix tie-break primary-path`、`no fast-reroute per-prefix tie-break interface-disjoint`、`no fast-reroute per-prefix tie-break broadcast-interface-disjoint`、`no fast-reroute per-prefix tie-break secondary-path` 并分别再次查询 | 每种类型配置后 `show running-config \| include tie-break` 回显包含对应关键字与 `index 10`（`downstream-path` 使用 `downstream` 关键字与 `index 10` 显示）；每次删除后回显不包含 `tie-break` |
| 观测 | 校验 4 种 required 形式 | DUTA：依次执行 `fast-reroute per-prefix tie-break node-protecting required index 80`、`fast-reroute per-prefix tie-break downstream required index 80`、`fast-reroute per-prefix tie-break downstream-path required index 80`、`fast-reroute per-prefix tie-break primary-path required index 80`，每次执行 `show running-config \| include tie-break`，随后依次执行 `no fast-reroute per-prefix tie-break node-protecting`、`no fast-reroute per-prefix tie-break downstream`、`no fast-reroute per-prefix tie-break downstream-path`、`no fast-reroute per-prefix tie-break primary-path` | 每种类型配置后回显包含对应关键字、`index 80` 与 `required`；删除命令被接受，无错误回显 |
| 观测 | 校验可接受 index 边界 | DUTA：对 `node-protecting` 依次以索引 `1`、`254`、`20`、`30`、`255` 执行 `no fast-reroute per-prefix tie-break node-protecting`、`fast-reroute per-prefix tie-break node-protecting index 1`、`fast-reroute per-prefix tie-break node-protecting index 254`、`fast-reroute per-prefix tie-break node-protecting index 20`、`fast-reroute per-prefix tie-break node-protecting index 30`、`fast-reroute per-prefix tie-break node-protecting index 255`；每个索引配置后执行 `show running-config \| include tie-break`，再执行 `no fast-reroute per-prefix tie-break node-protecting` | 索引 `1`、`254`、`20`、`255` 配置后 `show running-config \| include tie-break` 回显包含 `node-protecting`；索引 `30` 为默认值，配置后回显不包含 `node-protecting`，命令被接受；删除命令被接受，无错误回显 |
| 观测 | 校验非法 index 拒绝边界 | DUTA：`fast-reroute per-prefix tie-break node-protecting index 0`；`fast-reroute per-prefix tie-break node-protecting index 256` | 两条命令的回显分别包含 `Unrecognized command` 或 `Invalid input detected`，配置未被写入运行配置 |
| 观测 | 校验整组删除 | DUTA：`fast-reroute per-prefix tie-break node-protecting index 10`；`no fast-reroute per-prefix tie-break`；`show running-config \| include tie-break`；`no fast-reroute per-prefix enable` | 配置命令被接受；整组删除后回显不包含 `tie-break`；删除使能命令被接受，无错误回显 |
| 清理 | 退出配置并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | DUTA：执行 4.2 中的 tie-break 配置与删除命令并检查回显 | 支持分支：7 种类型 index 10、4 种 required index 80、index 1、254、20、30、255 均被接受，回显不包含 `% Invalid input` 与 `% Incomplete command`；index 0 与 256 的回显包含 `Unrecognized command` 或 `Invalid input detected`；不支持分支：探测命令的回显包含 `Unrecognized command` 或 `Invalid input detected`；全部分支回显均不包含 `Protocol daemon is not running` 与 `Cannot get reply from protocol daemon` |
| 表项面 | DUTA：`show running-config \| include tie-break` | 7 种类型 index 10 配置后回显包含对应类型关键字与 `index 10`，逐项删除后回显不包含 `tie-break`；4 种 required 形式配置后回显包含对应关键字、`index 80` 与 `required`；可接受边界索引 1、254、20、255 配置后回显包含 `node-protecting`，索引 30 为默认值、回显不包含 `node-protecting` 属于正常行为；整组删除后回显不包含 `tie-break`；不支持能力分支的回显不包含 `tie-break` |
| 恢复 / 资源面 | 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显不包含 `router ospf` 与 `tie-break`（残留对象数 = 0） |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

DUTA：

```text
configure terminal
no router ospf
exit
```

清理后检查：

- 在 DUTA 执行 `show running-config`，确认 `router ospf` 与 tie-break 配置均已删除，残留对象数 = 0。
- 清理命令返回成功，无 `% Invalid input`、`% Incomplete command` 等错误回显。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 步骤：基线 / 确认初始状态 | 初始状态与 3.1 初始状态一致 |  |  |  |
| 步骤：基线 / 进入 OSPF 进程并探测 tie-break 支持 | 命令回显不包含 `Protocol daemon is not running` 与 `Cannot get reply from protocol daemon`；支持分支继续校验，不支持分支确认 `tie-break` 未写入配置并删除使能 |  |  |  |
| 步骤：基线 / 删除探测配置 | 命令被接受，无 `% Invalid input` 或 `% Incomplete command` 回显 |  |  |  |
| 步骤：观测 / 逐项配置并删除 7 种 tie-break 类型 | 配置后回显包含对应关键字与 `index 10`；删除后回显不包含 `tie-break` |  |  |  |
| 步骤：观测 / 校验 4 种 required 形式 | 回显包含对应关键字、`index 80` 与 `required`；删除命令被接受 |  |  |  |
| 步骤：观测 / 校验可接受 index 边界 | 索引 1、254、20、255 配置后回显包含 `node-protecting`；索引 30 为默认值、回显不包含 `node-protecting` 且命令被接受；删除命令被接受 |  |  |  |
| 步骤：观测 / 校验非法 index 拒绝边界 | index 0 与 256 的回显包含 `Unrecognized command` 或 `Invalid input detected` |  |  |  |
| 步骤：观测 / 校验整组删除 | 整组删除后 `show running-config \| include tie-break` 回显不包含 `tie-break` |  |  |  |
| 步骤：清理 / 退出配置并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 观测：协议状态面 / DUTA：执行 4.2 中的 tie-break 配置与删除命令并检查回显 | 支持时上述配置均被接受且无错误；不支持时探测命令被明确拒绝；不出现协议守护进程异常回显 |  |  |  |
| 观测：表项面 / DUTA：`show running-config \| include tie-break` | 配置项写入运行配置且字段匹配；逐项、整组删除后回显不含 `tie-break` |  |  |  |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显不包含 `router ospf` 与 `tie-break`（残留对象数 = 0） |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
