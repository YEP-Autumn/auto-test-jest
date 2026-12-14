# LDP 进程可创建并出现在运行配置中

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：LDP 进程可创建并出现在运行配置中
- 所属特性 / 分组：`19-MPLS` / `01-ldp`
- 级别：P1
- 类型：CLI

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`mpls` |
| 软件版本 | 接受 `router ldp` |
| License | 无 |
| 端口数量 | 无需业务端口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

单设备配置与查询用例，无需额外拓扑；设备通过管理网或带内口登录。

## 3. 预置条件

### 3.1 初始状态

- 初始状态：设备未配置 `loopback0` 与 LDP 进程；设备可通过 Telnet/SSH 登录，并可进入全局配置模式

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
interface loopback0
ip address 1.1.1.1/32
exit
router ldp
router-id 1.1.1.1
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 配置 | 下发配置 | 按 4.1 执行 | 命令均被接受 |
| 观测 | `show running-config \| include router` | `show running-config \| include router` | 见 4.4 判据 |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 功能面 | `show running-config \| include router` | 配置命令被设备接受，无 `% Invalid input`、`% Incomplete command` 等错误；运行配置包含 `router ldp` 与 `router-id 1.1.1.1`；清理后 LDP 进程与 loopback 地址均被删除 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

判定规则：

- 配置命令被设备接受，无 `% Invalid input`、`% Incomplete command` 等错误。
- 运行配置包含 `router ldp` 与 `router-id 1.1.1.1`。
- 清理后 LDP 进程与 loopback 地址均被删除。

补充说明：

- 当前版本支持 `router ldp`，本用例按正向 CLI 验证设计，不再使用“命令不支持”的描述。

## 5. 清理

DUTA：

```text
configure terminal
no router ldp
no interface loopback 0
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
