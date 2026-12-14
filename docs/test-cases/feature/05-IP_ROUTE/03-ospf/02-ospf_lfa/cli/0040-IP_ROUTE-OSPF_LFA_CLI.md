# 接口角色命令在 L3 接口可配置和删除，在 L2 接口被拒绝

## 1. 基本信息

- 用例编号：`0040`
- 用例标题：接口角色命令在 L3 接口可配置和删除，在 L2 接口被拒绝
- 所属特性 / 分组：`05-IP_ROUTE` / `OSPF配置` / `OSPF LFA`
- 级别：P1
- 类型：CLI

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default` |
| 软件版本 | 接受接口角色命令 |
| License | 无 |
| 端口数量 | 两个接口，其中 `PortA` 支持 `no switchport` |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

| 设备 | 接口 | 对端设备 | 对端接口 |
| --- | --- | --- | --- |
| DUTA | `PortA` | 正向配置和删除接口角色命令 |  |
| DUTA | `PortB` | 负向校验命令被拒绝 |  |

## 3. 预置条件

### 3.1 初始状态

- 初始状态：`PortA` 处于二层默认态，`PortB` 保持二层状态；OSPF 进程、L3 地址和 LFA 配置为空

## 4. 测试步骤与预期结果

### 4.1 配置

```text
configure terminal
interface PortA
no switchport
ip address 10.0.0.1/24
ip ospf network point-to-point
exit
router ospf
network 10.0.0.0/24 area 0
fast-reroute per-prefix enable
exit
end
```

配置接口角色：

```text
configure terminal
interface PortA
ip ospf fast-reroute per-prefix candidate disable
ip ospf fast-reroute per-prefix protection disable
end
```

删除接口角色：

```text
configure terminal
interface PortA
no ip ospf fast-reroute per-prefix candidate disable
no ip ospf fast-reroute per-prefix protection disable
end
```

L2 接口负向校验：

```text
configure terminal
interface PortB
ip ospf fast-reroute per-prefix candidate disable
ip ospf fast-reroute per-prefix protection disable
exit
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 配置 | 下发配置 | 按 4.1 执行 | 命令均被接受 |
| 观测 | `show running-config \| include fast-reroute` | `show running-config \| include fast-reroute` | 见 4.4 判据 |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 功能面 | `show running-config \| include fast-reroute` | 命令被接受，观测结果与预期一致，清理后无残留 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

## 5. 清理

```text
configure terminal
no router ospf
interface PortA
no ip ospf fast-reroute per-prefix candidate disable
no ip ospf fast-reroute per-prefix protection disable
no ip ospf network
no ip address
switchport
exit
end
```

清理后检查：

```text
show running-config | include fast-reroute
show running-config | include ip address
```

- 现场保留：默认清理。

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
| `0040` |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
