# OSPF LFA tie-break 各类型默认优先级 index 与修改后 index 可按类型配置和恢复

## 1. 基本信息

- 用例编号：`0060`
- 用例标题：OSPF LFA tie-break 各类型默认优先级 index 与修改后 index 可按类型配置和恢复
- 所属特性 / 分组：`05-IP_ROUTE` / `03-ospf` / `02-ospf_lfa`
- 级别：P1
- 类型：CLI

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default`；无特殊拓扑后端要求 |
| 软件版本 | 支持 OSPF 进程配置与 7 种 `fast-reroute per-prefix tie-break` 类型及 `index` 配置 |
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

本用例不预置业务配置；执行阶段在 DUTA 临时进入 `router ospf` 进程视图使能 `fast-reroute per-prefix enable`，逐类型探测默认 index 边界、修改后 index 写入、`downstream`/`downstream-path` 共用配置项以及 4 种 `required` 形式，结束后删除临时配置并由第 5 章删除 OSPF 进程。

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 进入 OSPF 进程并使能 LFA | DUTA：`configure terminal`；`router ospf`；`fast-reroute per-prefix enable`；`exit`；`end` | 命令均被接受，无错误回显 |
| 观测 | 逐类型探测默认 index 边界 | 对 7 种类型分别依次执行 `no fast-reroute per-prefix tie-break <type>`；`fast-reroute per-prefix tie-break <type> index <默认值-1>`；`no ... <type>`；`fast-reroute per-prefix tie-break <type> index <默认值>`；`no ... <type>`；`fast-reroute per-prefix tie-break <type> index <默认值+1>`；每次后执行 `show running-config \| include tie-break`；默认值依次为；`node-protecting 30`；`downstream 90`；`downstream-path 90`；`primary-path 20`；`interface-disjoint 60`；`broadcast-interface-disjoint 70`；`secondary-path 255` | 默认值减 1 与加 1 的 index 均写入 running-config，且回显包含对应关键字与 `index <值>`；等于默认值的 index 被接受且 running-config 不显示该 tie-break 行；删除命令执行后 running-config 不包含 `tie-break`；由三次探测反推每种类型的默认 index 并校验与预期一致 |
| 观测 | 校验默认优先级排序 | 按上一步测得的默认 index 升序排列 7 种类型 | 默认优先级从高到低为 `primary-path:20`、`node-protecting:30`、`interface-disjoint:60`、`broadcast-interface-disjoint:70`、`downstream:90`、`downstream-path:90`、`secondary-path:255` |
| 观测 | 校验 downstream 与 downstream-path 共用配置项 | DUTA：`fast-reroute per-prefix tie-break downstream index 10`；`fast-reroute per-prefix tie-break downstream-path index 20`；`show running-config \| include tie-break` | 回显包含 `downstream` 与 `index 20`，不包含 `downstream` 与 `index 10`，后配置的 index 覆盖前者 |
| 观测 | 校验支持 required 的 4 种类型 | DUTA：依次执行 `fast-reroute per-prefix tie-break node-protecting required index 80`；`fast-reroute per-prefix tie-break downstream required index 80`；`fast-reroute per-prefix tie-break downstream-path required index 80`；`fast-reroute per-prefix tie-break primary-path required index 80`；每次执行 `show running-config \| include tie-break`；随后执行对应 `no fast-reroute per-prefix tie-break <type>` | 命令均被接受；running-config 包含对应关键字、`index 80` 与 `required`（`downstream-path` 使用 `downstream` 关键字显示）；删除后回显不包含 `tie-break` |
| 观测 | 清理临时 tie-break 配置 | DUTA：`no fast-reroute per-prefix tie-break`；`no fast-reroute per-prefix enable`；`exit`；`end` | 命令均被接受，无错误回显 |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | DUTA：执行 4.2 中 tie-break 配置与删除命令并检查回显 | 7 种类型 default±1 探测与 4 种 required 形式均被接受，回显不包含 `% Invalid input`、`% Incomplete command` |
| 表项面 | DUTA：`show running-config \| include tie-break` | default±1 中仅非默认值写入 running-config 并匹配对应关键字与 index；等于默认值的 index 配置后 running-config 不显示 tie-break 行；7 种类型默认 index 反推结果为 `primary-path 20`、`node-protecting 30`、`interface-disjoint 60`、`broadcast-interface-disjoint 70`、`downstream 90`、`downstream-path 90`、`secondary-path 255`；downstream/downstream-path 共用同一配置项；4 种 required 形式写入成功 |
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
| 步骤：基线 / 进入 OSPF 进程并使能 LFA | 命令均被接受，无错误回显 |  |  |  |
| 步骤：观测 / 逐类型探测默认 index 边界 | default±1 写入，默认值不显示，反推默认 index 与预期一致 |  |  |  |
| 步骤：观测 / 校验默认优先级排序 | 排序为 primary-path20 > node-protecting30 > interface-disjoint60 > broadcast-interface-disjoint70 > downstream90 = downstream-path90 > secondary-path255 |  |  |  |
| 步骤：观测 / 校验 downstream 与 downstream-path 共用配置项 | 后配置的 `downstream index 20` 覆盖 `index 10` |  |  |  |
| 步骤：观测 / 校验支持 required 的 4 种类型 | 4 种类型写入含关键字、`index 80` 与 `required` 的配置行，删除后无残留 |  |  |  |
| 步骤：观测 / 清理临时 tie-break 配置 | 命令均被接受，无错误回显 |  |  |  |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 观测：协议状态面 / DUTA：tie-break 命令回显 | 命令均被接受，无错误回显 |  |  |  |
| 观测：表项面 / DUTA：`show running-config \| include tie-break` | 默认与修改后 index 写入/省略符合预期，7 种类型默认 index 与排序测得正确 |  |  |  |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显不包含 `router ospf` 与 `tie-break`（残留对象数 = 0） |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
