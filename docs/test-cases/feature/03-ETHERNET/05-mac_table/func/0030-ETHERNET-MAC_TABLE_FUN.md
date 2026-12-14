# clear mac address-table dynamic 清空动态表项与计数

## 1. 基本信息

- 用例编号：`0030`
- 用例标题：clear mac address-table dynamic 清空动态表项与计数
- 所属特性 / 分组：`03-ETHERNET` / `05-mac_table`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default` |
| 软件版本 | 无 |
| License | 无 |
| 端口数量 | 无 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

单设备 CLI 用例。

## 3. 预置条件

### 3.1 初始状态

- 初始状态：接口和业务配置处于默认状态

## 4. 测试步骤与预期结果

### 4.1 配置

```text
configure terminal
mac-address-table aging-time 100
end
clear mac address-table dynamic
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 配置 | 下发配置 | 按 4.1 执行 | 命令均被接受 |
| 观测 | `clear mac address-table dynamic`、`show mac address-table count` | `clear mac address-table dynamic`、`show mac address-table count` | 见 4.4 判据 |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 功能面 | `clear mac address-table dynamic`、`show mac address-table count` | 清空命令成功执行；动态表项计数为 0，总计数为 0；删除 aging-time 后恢复默认 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

判定规则：

- 清空命令成功执行。
- 动态表项计数为 0，总计数为 0。
- 删除 aging-time 后恢复默认。

补充说明：

- 若环境存在静态表项，需要调整期望值为静态计数。

## 5. 清理

```text
configure terminal
no mac-address-table aging-time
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
| `0030` |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
