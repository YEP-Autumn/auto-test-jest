# OSPF LFA tie-break 命令在支持时可按类型和 index 配置，不支持时被明确拒绝

## 1. 基本信息

- 用例编号：`0030`
- 用例标题：OSPF LFA tie-break 命令在支持时可按类型和 index 配置，不支持时被明确拒绝
- 所属特性 / 分组：`05-IP_ROUTE` / `OSPF配置` / `OSPF LFA`
- 级别：P1
- 类型：CLI

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default`；拓扑后端：无特殊要求 |
| 软件版本 | 接受 tie-break 命令 |
| License | 无 |
| 端口数量 | 无特殊要求 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

单设备执行，无需拓扑后端。

| 设备 | 接口 | 对端设备 | 对端接口 |
| --- | --- | --- | --- |
| DUTA | 无 | 在 `router ospf` 视图验证 tie-break 命令 |  |

## 3. 预置条件

### 3.1 初始状态

- 初始状态：OSPF 进程和 LFA 配置为空

## 4. 测试步骤与预期结果

### 4.1 配置

```text
configure terminal
router ospf
fast-reroute per-prefix enable
fast-reroute per-prefix tie-break node-protecting index 10
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 配置 | 下发配置 | 按 4.1 执行 | 命令均被接受 |
| 观测 | 观测与判定 | 按 4.4 执行 | 见 4.4 判据 |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 表项 / 配置面 | `show running-config` | 回显包含：探测命令回显：代表命令被接受，`% Unrecognized command` 或 `% Invalid input detected`；配置回显：各类型和 index 写入 running-config，命令被拒绝，不产生配置；`required` 形式：running-config 包含 `required`，不适用；`index 0` / `index 256`：命令被拒绝，不适用；逐项 `no`：对应类型从 running-config 消失，不适用；整体 `no`：全部 tie-break 配置从 running-config 消失，不适用；配置残留：删除后 `show running-config \，include tie-break` 无输出；守护进程异常：命令执行后回显 `% Cannot get reply from protocol daemon` 或 `% Protocol daemon is not running`，记录 `Fail`，登记设备缺陷，停止后续测试；index 20/30/255：新镜像回显 `% OSPF unknown error.` 或未写入 running-config，记录 `Fail`，登记 index 范围缺陷；用例结论：`Pass`，`Blocked / Not Supported` |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

## 5. 清理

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
| `0030` | | | |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
