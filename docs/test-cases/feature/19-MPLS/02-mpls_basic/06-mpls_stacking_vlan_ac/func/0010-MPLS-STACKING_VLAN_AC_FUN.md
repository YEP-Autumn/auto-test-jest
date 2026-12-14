# 配置 VPLS stacking VLAN AC 后 VPLS 状态为 Up 且 AC 配置正确

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：配置 VPLS stacking VLAN AC 后 VPLS 状态为 Up 且 AC 配置正确
- 所属特性 / 分组：`19-MPLS` / `02-mpls_basic/06-mpls_stacking_vlan_ac`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 支持 `mpls-vpls` 或 `mpls-l2-circuit` 的 `stacking-vlan` 参数；支持所需 VPLS / VPWS 实例、AC 与 VLAN 范围 |
| 软件版本 | 支持本文命令的 MPLS 版本 |
| License | 无 |
| 端口数量 | DUTA / DUTB 各至少 2 个接口（`PortA`、`PortD`） |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
                         +--------+                   +--------+
                         |        |--PortA <=> PortA--|        |
 StreamPort.A <=> PortD--|  DUTA  |                   |  DUTB  |--PortD <=> StreamPort.B
                         |        |--PortC <=> PortC--|        |
                         +--------+                   +--------+
```

| 设备 | 接口 | 对端设备 | 对端接口 |
| --- | --- | --- | --- |
| DUTA | PortA | DUTB | PortA |
| DUTA | PortD | StreamPort.A |  |
| DUTB | PortA | DUTA | PortA |
| DUTB | PortD | StreamPort.B |  |
| StreamPort.A | - | DUTA | PortD |
| StreamPort.B | - | DUTB | PortD |

## 3. 预置条件

### 3.1 初始状态

- 初始状态：DUTA / DUTB 接口处于二层或三层默认态；VLAN、VPLS、VPWS、raw vlan group、LDP、RIP、loopback 均为空；需要预先存在的配置：无

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
interface PortA
no switchport
label-switching
ip address 11.11.9.1/24
enable-ldp
exit
interface PortD
switchport mode trunk
mpls-vpls v1 vlan 100 stacking-vlan 300
exit
interface loopback0
ip address 11.11.1.1/32
exit
mpls vpls v1 100
vpls-peer 11.11.4.4 tagged
exit
router rip
network 11.11.0.0/16
exit
router ldp
router-id 11.11.1.1
targeted-peer 11.11.4.4
transport-address 11.11.1.1
end
```

DUTB：

```text
configure terminal
interface PortA
no switchport
label-switching
ip address 11.11.9.2/24
enable-ldp
exit
interface PortD
switchport mode trunk
mpls-vpls v1 vlan 100 stacking-vlan 300
exit
interface loopback0
ip address 11.11.4.4/32
exit
mpls vpls v1 100
vpls-peer 11.11.1.1 tagged
exit
router rip
network 11.11.0.0/16
exit
router ldp
router-id 11.11.4.4
targeted-peer 11.11.1.1
transport-address 11.11.4.4
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 基线检查 | `show running-config`；`show ldp session` | 无本用例残留，邻居为初始状态 |
| 配置 | 配置生效 | 按 4.1 下发 | 命令均被接受，无 `% Invalid input` |
| 收敛 | 等待收敛 | 等待 DUTA 的 `show ldp session` 匹配 `11.11.4.4.*?OPERATIONAL` | 4.3 中的邻居、VPLS 或 VC 条件满足 |
| 收敛 | 等待收敛 | 等待 DUTB 的 `show ldp session` 匹配 `11.11.1.1.*?OPERATIONAL` | 4.3 中的邻居、VPLS 或 VC 条件满足 |
| 发送 | 发送流量 | 执行 `show ldp vpls`，确认 DUTA / DUTB 的 VPLS 状态为 `Up`。 | 见 4.4 判据 |
| 发送 | 发送流量 | 执行 `show running-config interface PortD`，检查 stacking VLAN AC。 | 见 4.4 判据 |
| 观测 | 观测 / 判定 | 按 4.4 执行 | 配置、状态和转发符合预期 |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 配置 / 表项面 | `show running-config interface PortA` 或 `PortB` | 包含 stacking VLAN AC 配置 |
| 协议状态面 | `show ldp session`、`show ldp vpls` | 邻居 `OPERATIONAL`，VPLS `Up` |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无 AC、VPLS、VPWS、raw vlan group、LDP、RIP、loopback、镜像残留 |

判定规则：

- 步骤 1：DUTA / DUTB 的 LDP 邻居均为 `OPERATIONAL`。
- 步骤 2：DUTA / DUTB 的 `show ldp vpls` 均显示 `Up`。
- 步骤 3：DUTA / DUTB 的 `PortD` 运行配置均包含 `mpls-vpls v1 vlan 100 stacking-vlan 300`。
- 步骤 4：清理后无 AC、VPLS、LDP、RIP、loopback 残留。

补充说明：

- 本用例验证 VPLS stacking VLAN AC 的控制面状态，不发送流量。
- DUTB 的 loopback 地址为 11.11.4.4，不作为 DUTB 自身就绪检查目标。

## 5. 清理

DUTA / DUTB：

```text
configure terminal
interface PortA
disable-ldp
switchport
exit
interface PortD
no mpls-vpls v1 vlan 100 stacking-vlan 300
switchport mode access
exit
no interface loopback 0
no mpls vpls v1
no router rip
no router ldp
end
```

清理后检查：

```text
show running-config | include mpls-vpls
show running-config | include mpls-l2-circuit
show running-config | include raw vlan
show mpls vpls
show mpls l2-circuit
show ldp session
```

确认上述命令无本用例对象回显，且接口恢复为二层默认态。

- 现场保留：默认清理；保留位置：无。

## 6. 执行与结果记录

- 结论：`Pass`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 配置 / 表项面 | 见 4.4 判据 | 符合预期 | `Pass` | 自动化执行日志 |
| 协议状态面 | 见 4.4 判据 | 符合预期 | `Pass` | 自动化执行日志 |
| 恢复 / 资源面 | 见 4.4 判据 | 符合预期 | `Pass` | 自动化执行日志 |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0010` | `Pass` | 配置、观测与清理均符合预期 | 自动化执行日志 |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
