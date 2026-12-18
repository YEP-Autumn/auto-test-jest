# OSPF LFA tie-break 命令可按类型和 index 配置并支持逐项与整体删除

## 用例清单

| 子用例编号 | 标题 | 类型 | 结论 |
| --- | --- | --- | --- |
| `0030.1` | OSPF LFA tie-break node-protecting/downstream/downstream-path 可按 index 10 配置并逐项删除 | CLI | |
| `0030.2` | OSPF LFA tie-break primary-path/interface-disjoint/broadcast-interface-disjoint/secondary-path 可按 index 10 配置并逐项删除 | CLI | |
| `0030.3` | OSPF LFA tie-break node-protecting 与 downstream 的 required index 80 可配置并删除 | CLI | |
| `0030.4` | OSPF LFA tie-break downstream-path 与 primary-path 的 required index 80 可配置并删除 | CLI | |
| `0030.5` | OSPF LFA tie-break node-protecting index 1 与 254 写入运行配置 | CLI | |
| `0030.6` | OSPF LFA tie-break node-protecting index 20 与 255 写入运行配置 | CLI | |
| `0030.7` | OSPF LFA tie-break node-protecting index 30 为默认值不写入运行配置 | CLI | |
| `0030.8` | OSPF LFA tie-break 整体删除命令清除全部 tie-break 配置 | CLI | |

## 1. 基本信息

- 用例编号：`0030`
- 用例标题：OSPF LFA tie-break 命令可按类型和 index 配置并支持逐项与整体删除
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

0030.1：

```text
configure terminal
router ospf
fast-reroute per-prefix enable
no fast-reroute per-prefix tie-break
fast-reroute per-prefix tie-break node-protecting index 10
exit
end
configure terminal
router ospf
no fast-reroute per-prefix tie-break node-protecting
exit
end
configure terminal
router ospf
fast-reroute per-prefix tie-break downstream index 10
exit
end
configure terminal
router ospf
no fast-reroute per-prefix tie-break downstream
exit
end
configure terminal
router ospf
fast-reroute per-prefix tie-break downstream-path index 10
exit
end
configure terminal
router ospf
no fast-reroute per-prefix tie-break downstream-path
exit
end
```

0030.2：

```text
configure terminal
router ospf
fast-reroute per-prefix enable
no fast-reroute per-prefix tie-break
fast-reroute per-prefix tie-break primary-path index 10
exit
end
configure terminal
router ospf
no fast-reroute per-prefix tie-break primary-path
exit
end
configure terminal
router ospf
fast-reroute per-prefix tie-break interface-disjoint index 10
exit
end
configure terminal
router ospf
no fast-reroute per-prefix tie-break interface-disjoint
exit
end
configure terminal
router ospf
fast-reroute per-prefix tie-break broadcast-interface-disjoint index 10
exit
end
configure terminal
router ospf
no fast-reroute per-prefix tie-break broadcast-interface-disjoint
exit
end
configure terminal
router ospf
fast-reroute per-prefix tie-break secondary-path index 10
exit
end
configure terminal
router ospf
no fast-reroute per-prefix tie-break secondary-path
exit
end
```

0030.3：

```text
configure terminal
router ospf
fast-reroute per-prefix enable
fast-reroute per-prefix tie-break node-protecting required index 80
exit
end
configure terminal
router ospf
no fast-reroute per-prefix tie-break node-protecting
exit
end
configure terminal
router ospf
fast-reroute per-prefix tie-break downstream required index 80
exit
end
configure terminal
router ospf
no fast-reroute per-prefix tie-break downstream
exit
end
```

0030.4：

```text
configure terminal
router ospf
fast-reroute per-prefix enable
fast-reroute per-prefix tie-break downstream-path required index 80
exit
end
configure terminal
router ospf
no fast-reroute per-prefix tie-break downstream-path
exit
end
configure terminal
router ospf
fast-reroute per-prefix tie-break primary-path required index 80
exit
end
configure terminal
router ospf
no fast-reroute per-prefix tie-break primary-path
exit
end
```

0030.5：

```text
configure terminal
router ospf
fast-reroute per-prefix enable
no fast-reroute per-prefix tie-break
fast-reroute per-prefix tie-break node-protecting index 1
exit
end
configure terminal
router ospf
no fast-reroute per-prefix tie-break node-protecting
fast-reroute per-prefix tie-break node-protecting index 254
exit
end
configure terminal
router ospf
no fast-reroute per-prefix tie-break node-protecting
exit
end
```

0030.6：

```text
configure terminal
router ospf
fast-reroute per-prefix enable
no fast-reroute per-prefix tie-break
fast-reroute per-prefix tie-break node-protecting index 20
exit
end
configure terminal
router ospf
no fast-reroute per-prefix tie-break node-protecting
fast-reroute per-prefix tie-break node-protecting index 255
exit
end
configure terminal
router ospf
no fast-reroute per-prefix tie-break node-protecting
exit
end
```

0030.7：

```text
configure terminal
router ospf
fast-reroute per-prefix enable
no fast-reroute per-prefix tie-break
fast-reroute per-prefix tie-break node-protecting index 30
exit
end
```

0030.8：

```text
configure terminal
router ospf
fast-reroute per-prefix enable
fast-reroute per-prefix tie-break node-protecting index 10
exit
end
configure terminal
router ospf
no fast-reroute per-prefix tie-break
no fast-reroute per-prefix enable
exit
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 确认设备初始状态 | `show running-config \| include router ospf`；`show running-config \| include tie-break` | 回显不包含 `router ospf` 与 `tie-break` |
| 观测 | 子用例 0030.1 配置并删除前 3 种 tie-break 类型 | 按 4.1 中 `0030.1` 的配置依次执行；每次配置或删除后执行：`show running-config \| include tie-break` | `node-protecting` 与 `downstream` 配置后回显包含对应关键字与 `index 10`；`downstream-path` 配置后回显包含 `downstream` 与 `index 10`；每次删除后回显不包含 `tie-break` |
| 观测 | 子用例 0030.2 配置并删除其余 4 种 tie-break 类型 | 按 4.1 中 `0030.2` 的配置依次执行；每次配置或删除后执行：`show running-config \| include tie-break` | 每种类型配置后回显包含对应关键字与 `index 10`；每次删除后回显不包含 `tie-break` |
| 观测 | 子用例 0030.3 校验 node-protecting 与 downstream 的 required 形式 | 按 4.1 中 `0030.3` 的配置依次执行；每次配置或删除后执行：`show running-config \| include tie-break` | 配置后回显包含对应关键字、`index 80` 与 `required`；删除后回显不包含 `tie-break` |
| 观测 | 子用例 0030.4 校验 downstream-path 与 primary-path 的 required 形式 | 按 4.1 中 `0030.4` 的配置依次执行；每次配置或删除后执行：`show running-config \| include tie-break` | `downstream-path` 配置后回显包含 `downstream`、`index 80` 与 `required`；`primary-path` 配置后回显包含 `primary-path`、`index 80` 与 `required`；删除后回显不包含 `tie-break` |
| 观测 | 子用例 0030.5 校验 index 1 与 254 | 按 4.1 中 `0030.5` 的配置依次执行；每次配置或删除后执行：`show running-config \| include tie-break` | 索引 `1` 与 `254` 配置后回显分别包含 `node-protecting index 1` 与 `node-protecting index 254`；删除后回显不包含 `tie-break` |
| 观测 | 子用例 0030.6 校验 index 20 与 255 | 按 4.1 中 `0030.6` 的配置依次执行；每次配置或删除后执行：`show running-config \| include tie-break` | 索引 `20` 与 `255` 配置后回显分别包含 `node-protecting index 20` 与 `node-protecting index 255`；删除后回显不包含 `tie-break` |
| 观测 | 子用例 0030.7 校验默认 index 30 | 按 4.1 中 `0030.7` 的配置执行，随后执行：`show running-config \| include tie-break` | 配置命令被接受；索引 `30` 为默认值，回显不包含 `tie-break` |
| 观测 | 子用例 0030.8 校验整体删除 | 按 4.1 中 `0030.8` 的配置依次执行；删除后执行：`show running-config \| include tie-break` | 单项配置写入 running-config；整体删除后回显不包含 `tie-break`；删除使能命令被接受，无错误回显 |
| 清理 | 全部子用例结束后统一清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | DUTA 按 4.1 配置执行各子用例的 tie-break 配置、删除命令并检查命令回显。 | 7 种类型 index 10、4 种 required index 80、index 1、254、20、30、255 配置及对应删除命令均被接受，回显不包含业务错误。 |
| 表项面 | DUTA 执行：`show running-config \| include tie-break` | 7 种类型 index 10 配置后回显包含对应类型关键字与 `index 10`（`downstream-path` 按 `downstream` 显示），逐项删除后回显不包含 `tie-break`；4 种 required 形式配置后回显包含对应关键字、`index 80` 与 `required`，删除后无残留；索引 1、254、20、255 配置后回显包含 `node-protecting` 与对应 index，索引 30 配置后回显不包含 `tie-break`；整组删除后回显不包含 `tie-break`。 |
| 恢复 / 资源面 | DUTA 执行第 5 章清理命令后执行：`show running-config` | 清理命令均执行成功；回显不包含 `router ospf` 与 `tie-break`，残留对象数 = 0。 |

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
- 清理命令返回成功，无业务错误回显。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 步骤：基线 / 确认设备初始状态 | 回显不包含 `router ospf` 与 `tie-break` |  |  |  |
| 步骤：观测 / 子用例 0030.1 配置并删除前 3 种 tie-break 类型 | 配置后回显包含对应关键字与 `index 10`；删除后无残留 |  |  |  |
| 步骤：观测 / 子用例 0030.2 配置并删除其余 4 种 tie-break 类型 | 配置后回显包含对应关键字与 `index 10`；删除后无残留 |  |  |  |
| 步骤：观测 / 子用例 0030.3 校验 node-protecting 与 downstream 的 required 形式 | 回显包含对应关键字、`index 80` 与 `required`；删除后无残留 |  |  |  |
| 步骤：观测 / 子用例 0030.4 校验 downstream-path 与 primary-path 的 required 形式 | 回显包含对应关键字、`index 80` 与 `required`；删除后无残留 |  |  |  |
| 步骤：观测 / 子用例 0030.5 校验 index 1 与 254 | 回显包含 `node-protecting index 1` 与 `node-protecting index 254`；删除后无残留 |  |  |  |
| 步骤：观测 / 子用例 0030.6 校验 index 20 与 255 | 回显包含 `node-protecting index 20` 与 `node-protecting index 255`；删除后无残留 |  |  |  |
| 步骤：观测 / 子用例 0030.7 校验默认 index 30 | 命令被接受，running-config 不包含 `tie-break` |  |  |  |
| 步骤：观测 / 子用例 0030.8 校验整体删除 | 配置写入后整组删除，running-config 不包含 `tie-break` |  |  |  |
| 步骤：清理 / 全部子用例结束后统一清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 观测：协议状态面 / DUTA：执行 tie-break 配置、删除命令并检查回显 | 配置与删除命令均被接受，回显不包含业务错误 |  |  |  |
| 观测：表项面 / DUTA：`show running-config \| include tie-break` | 配置项写入运行配置且字段匹配；逐项、整组删除后回显不含 `tie-break` |  |  |  |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显不包含 `router ospf` 与 `tie-break`（残留对象数 = 0） |  |  |  |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0030.1` | | | |
| `0030.2` | | | |
| `0030.3` | | | |
| `0030.4` | | | |
| `0030.5` | | | |
| `0030.6` | | | |
| `0030.7` | | | |
| `0030.8` | | | |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
