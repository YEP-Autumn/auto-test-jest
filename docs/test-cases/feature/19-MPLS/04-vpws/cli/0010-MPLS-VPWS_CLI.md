# VPWS show mpls l2-circuit 可查询到已配置实例

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：VPWS show mpls l2-circuit 可查询到已配置实例
- 所属特性 / 分组：`19-MPLS` / `04-vpws`
- 级别：P1
- 类型：CLI

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`mpls` |
| 软件版本 | 支持 `show mpls l2-circuit` |
| License | 无 |
| 端口数量 | 无需业务端口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

单设备配置与查询用例，无需额外拓扑；设备通过管理网或带内口登录。

## 3. 预置条件

### 3.1 初始状态

- 初始状态：设备上不存在名称为 `t1` 的 `mpls l2-circuit` 配置；设备可通过 Telnet/SSH 登录，并可进入全局配置模式

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
mpls l2-circuit t1 200 192.168.11.10 raw
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 配置 | 下发配置 | 按 4.1 执行 | 命令均被接受 |
| 观测 | `show mpls l2-circuit` | `show mpls l2-circuit` | 见 4.4 判据 |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 功能面 | `show mpls l2-circuit` | 配置命令被设备接受，无 `% Invalid input`、`% Incomplete command` 等错误；`show mpls l2-circuit` 回显匹配 `t1` 与 `200`；清理后虚电路表项不再出现 `t1` |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

判定规则：

- 配置命令被设备接受，无 `% Invalid input`、`% Incomplete command` 等错误。
- `show mpls l2-circuit` 回显匹配 `t1` 与 `200`。
- 清理后虚电路表项不再出现 `t1`。

补充说明：

- 未绑定 AC 时 `show mpls vc-table` 为空，因此使用 `show mpls l2-circuit` 查询已配置实例。

## 5. 清理

DUTA：

```text
configure terminal
no mpls l2-circuit t1
end
```

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 功能面 | 见 4.4 判据 |  |  |  |
| 恢复 / 资源面 | 见 4.4 判据 |  |  |  |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0010` |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
