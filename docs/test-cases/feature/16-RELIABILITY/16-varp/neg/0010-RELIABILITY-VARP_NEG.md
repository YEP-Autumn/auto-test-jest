# IPv6 VARP 虚拟地址命令在当前环境不可用（Blocked：设备不支持，手册已定义）

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：IPv6 VARP 虚拟地址命令在当前环境不可用（Blocked：设备不支持，手册已定义）
- 所属特性 / 分组：`16-RELIABILITY` / `16-varp`
- 级别：P1
- 类型：反向

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default` |
| 软件版本 | 接受 `ipv6 virtual-router address` |
| License | 无 |
| 端口数量 | 三层接口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

单设备 CLI 用例，无需额外拓扑；设备通过管理网或带内口登录。

## 3. 预置条件

### 3.1 初始状态

- 初始状态：Port.A 为二层接口，未配置 IPv6 地址；设备可通过 Telnet/SSH 登录，并可进入全局配置模式

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
interface Port.A
no switchport
ipv6 address 2001:db8:30::1/64
ipv6 virtual-router address 2001:db8:30::100
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 配置 | 下发配置 | 按 4.1 执行 | 命令均被接受 |
| 观测 | `show running-config interface Port.A` | `show running-config interface Port.A` | 见 4.4 判据 |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 功能面 | `show running-config interface Port.A` | 命令被接受并写入运行配置：`Pass`；当前设备返回 `% Invalid input`：标记 `Blocked`，不判为功能失败；清理后接口恢复二层状态，无 IPv6 地址残留 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

判定规则：

- 命令被接受并写入运行配置：`Pass`。
- 当前设备返回 `% Invalid input`：标记 `Blocked`，不判为功能失败。
- 清理后接口恢复二层状态，无 IPv6 地址残留。

补充说明：

- COMMAND 手册 13.16.3 已定义 `ipv6 virtual-router address`，因此不再将“命令不支持”作为通过条件。

## 5. 清理

DUTA：

```text
configure terminal
interface Port.A
no ipv6 virtual-router address 2001:db8:30::100
no ipv6 address 2001:db8:30::1/64
switchport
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
