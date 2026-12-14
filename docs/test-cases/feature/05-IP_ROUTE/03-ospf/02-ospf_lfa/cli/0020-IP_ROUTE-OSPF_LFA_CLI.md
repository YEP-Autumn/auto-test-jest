# 多 VRF 下独立 OSPF 进程可分别使能 LFA 且互不影响

## 1. 基本信息

- 用例编号：`0020`
- 用例标题：多 VRF 下独立 OSPF 进程可分别使能 LFA 且互不影响
- 所属特性 / 分组：`05-IP_ROUTE` / `OSPF配置` / `OSPF LFA`
- 级别：P1
- 类型：CLI

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default` |
| 软件版本 | 接受本用例命令 |
| License | 无 |
| 端口数量 | 按拓扑需要 2~4 个三层接口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

| 设备 | 接口 | 对端设备 | 对端接口 |
| --- | --- | --- | --- |
| DUTA | `PortA` | 配置验证对象 |  |
| DUTA | vpn1 / vpn2 | 多 VRF 场景使用 |  |

## 3. 预置条件

### 3.1 初始状态

- 初始状态：接口处于默认二层状态；OSPF 进程、Loopback、L3 地址和 LFA 配置为空；拓扑后端已建立并启用对应链路

## 4. 测试步骤与预期结果

### 4.1 配置

```text
configure terminal
ip vrf vpn1
exit
ip vrf vpn2
exit
router ospf 100 vrf vpn1
fast-reroute per-prefix enable
exit
router ospf 200 vrf vpn2
fast-reroute per-prefix enable
exit
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 配置 | 下发配置 | 按 4.1 执行 | 命令均被接受 |
| 观测 | `show running-config \| include router ospf`、`show ip ospf 100` | `show running-config \| include router ospf`、`show ip ospf 100` | 见 4.4 判据 |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 功能面 | `show running-config \| include router ospf`、`show ip ospf 100` | 命令被接受，观测结果与预期一致，清理后无残留 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

## 5. 清理

```text
configure terminal
no router ospf 100
no router ospf 200
no ip vrf vpn1
no ip vrf vpn2
end
```

清理后检查：

```text
show running-config | include router ospf
show ip ospf processes-count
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
| `0020` |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
