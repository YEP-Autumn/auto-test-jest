# OVSDB enable 命令在当前环境不可用（Blocked：设备不支持，手册已定义）

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：OVSDB enable 命令在当前环境不可用（Blocked：设备不支持，手册已定义）
- 所属特性 / 分组：`17-NETWORK_VIRTUALIZATION` / `05-ovsdb`
- 级别：P1
- 类型：反向

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default` |
| 软件版本 | 接受 `ovsdb enable` |
| License | 无 |
| 端口数量 | 无特殊要求 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

单设备 CLI 用例，无需额外拓扑；设备通过管理网或带内口登录。

## 3. 预置条件

### 3.1 初始状态

- 初始状态：设备未配置 OVSDB；设备可通过 Telnet/SSH 登录，并可进入全局配置模式

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
ovsdb enable
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 配置 | 下发配置 | 按 4.1 执行 | 命令均被接受 |
| 观测 | `show running-config \| include ovsdb` | `show running-config \| include ovsdb` | 见 4.4 判据 |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 功能面 | `show running-config \| include ovsdb` | 命令被接受并写入运行配置：`Pass`；当前设备返回 `% Invalid input`：标记 `Blocked`，不判为功能失败；清理后运行配置不包含 OVSDB 条目 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

判定规则：

- 命令被接受并写入运行配置：`Pass`。
- 当前设备返回 `% Invalid input`：标记 `Blocked`，不判为功能失败。
- 清理后运行配置不包含 OVSDB 条目。

补充说明：

- COMMAND 手册 17.2.1 已定义 `ovsdb enable`，因此不再将“命令不支持”作为通过条件。

## 5. 清理

DUTA：

```text
configure terminal
no ovsdb enable
end
```

- 用例结束后按第 5 章清理现场。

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
