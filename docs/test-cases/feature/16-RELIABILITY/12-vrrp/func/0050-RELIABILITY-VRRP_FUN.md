# VRRP 支持同一接口多个 VRID 会话并存

## 1. 基本信息

- 用例编号：`0050`
- 用例标题：VRRP 支持同一接口多个 VRID 会话并存
- 所属特性 / 分组：`16-RELIABILITY` / `12-vrrp`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default` |
| 软件版本 | 无 |
| License | 无 |
| 端口数量 | PortA 可配置 IPv4 地址 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

单设备；PortA 配置 `10.10.10.1/24`，创建 VRID 5/6，虚拟地址分别为 `.105/.106`。

## 3. 预置条件

### 3.1 初始状态

- 初始状态：接口和业务配置处于默认状态

## 4. 测试步骤与预期结果

### 4.1 配置

```text
configure terminal
interface PortA
no switchport
ip address 10.10.10.1/24
exit
router vrrp 5
virtual-ip 10.10.10.105
interface PortA
enable
exit
router vrrp 6
virtual-ip 10.10.10.106
interface PortA
enable
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 配置 | 下发配置 | 按 4.1 执行 | 命令均被接受 |
| 观测 | `show vrrp` | `show vrrp` | 见 4.4 判据 |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 功能面 | `show vrrp` | 会话计数为 2；两个 VRID 的虚拟地址正确显示；清理后 `show vrrp` 不再包含 VRID 5/6 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

判定规则：

- 会话计数为 2。
- 两个 VRID 的虚拟地址正确显示。
- 清理后 `show vrrp` 不再包含 VRID 5/6。

补充说明：

- 无对端时状态为 Backup/Initialize 属正常，本用例不校验 Master 选举。

## 5. 清理

```text
configure terminal
router vrrp 5
disable
exit
router vrrp 6
disable
exit
no router vrrp 5
no router vrrp 6
interface PortA
no ip address
switchport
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
| `0050` |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
