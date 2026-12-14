# 存在 out-of-range 条目时已匹配 VLAN 仍按显式条目转换

## 1. 基本信息

- 用例编号：`0030`
- 用例标题：存在 out-of-range 条目时已匹配 VLAN 仍按显式条目转换
- 所属特性 / 分组：`03-ETHERNET` / `VLAN映射配置` / `VLAN转换`
- 级别：P1
- 类型：流量

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default`；测试仪端口：`StreamPort.A`、`StreamPort.B`；映射表、EVC、VLAN 数量满足用例要求 |
| 软件版本 | 无 |
| License | 支持 EVC 与 VLAN 映射 |
| 端口数量 | 至少 2 个可切换为 trunk 的接口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
                         +--------+
 StreamPort.A <=> PortA--|  DUTA  |--PortB <=> StreamPort.B
                         +--------+
```

内置拓扑：`LinkConstraint.one_device_topo_links_type_1`。

## 3. 预置条件

### 3.1 初始状态

- 初始状态：接口处于二层默认态或三层默认态，执行配置前不要求预先切换模式；设备上不存在 `vm` 映射表、本用例使用的 EVC 和 VLAN；测试仪端口已连接并可用，收发端口与拓扑中的 `StreamPort` 对应

## 4. 测试步骤与预期结果

### 4.1 配置

```text
configure terminal
vlan database
vlan 10,11,200,300
exit
ethernet evc 1
dot1q mapped-vlan 200
exit
ethernet evc 2
dot1q mapped-vlan 300
exit
vlan mapping table vm
raw-vlan 10 evc 1
raw-vlan out-of-range evc 2
exit
interface PortA
switchport
switchport mode trunk
switchport trunk vlan-translation
switchport trunk vlan-translation mapping table vm
switchport trunk allowed vlan all
exit
interface PortB
switchport
switchport mode trunk
switchport trunk allowed vlan all
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 执行基线检查 | DUTA：执行基线检查 | 映射表、EVC、被测 VLAN 均不存在 |
| 配置 | 下发配置 | 按 4.1 执行 | 命令均被接受，无 `% Invalid input` 等报错 |
| 基线 | 在接收端口启动抓包 | 测试仪：在接收端口启动抓包 | 抓包启动成功 |
| 基线 | 从发送端口发送 4.1 规定的报文 | 测试仪：从发送端口发送 4.1 规定的报文 | 发送成功，步数 10 |
| 观测 | 在接收端口校验报文 | 测试仪：在接收端口校验报文 | 命中 4.1 规定的报文，计数为 10 |
| 清理 | 清理 | 按第 5 章执行 | 映射表、EVC、VLAN 和接口配置均无残留 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 表项 / 配置面 | `show running-config` | 回显包含：VLAN 10 命中显式条目，转换为 `raw-vlan 10` 对应 EVC 的 mapped VLAN 200；未匹配 VLAN 11 在当前版本不会按 `raw-vlan out-of-range` 转发，捕获计数为 0；`show vlan mapping table` 中仍显示 out-of-range 条目；判定 VLAN 10 命中 VLAN 200 共 10 帧，VLAN 11 命中 0 帧；VLAN 10 转换无丢包、无重复帧 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

## 5. 清理

```text
configure terminal
interface PortA
no switchport trunk vlan-translation mapping table
no switchport trunk vlan-translation
switchport mode access
exit
interface PortB
switchport mode access
exit
no vlan mapping table vm
no ethernet evc 1
no ethernet evc 2
vlan database
no vlan 10,11,200,300
exit
end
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
