# 配置 VPWS stacking VLAN AC 后 VC 表项为 Active 且 AC 配置正确

## 1. 基本信息

- 用例编号：`0020`
- 用例标题：配置 VPWS stacking VLAN AC 后 VC 表项为 Active 且 AC 配置正确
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
ip address 8.8.8.1/24
enable-ldp
exit
interface PortD
switchport mode trunk
mpls-l2-circuit v1 vlan 100 stacking-vlan 200
exit
interface loopback0
ip address 192.168.10.10/32
exit
router rip
network 0.0.0.0/0
exit
router ldp
router-id 192.168.10.10
targeted-peer 192.168.11.10
exit
mpls l2-circuit v1 200 192.168.11.10 tagged
end
```

DUTB：

```text
configure terminal
interface PortA
no switchport
label-switching
ip address 8.8.8.2/24
enable-ldp
exit
interface PortD
switchport mode trunk
mpls-l2-circuit v1 vlan 100 stacking-vlan 200
exit
interface loopback0
ip address 192.168.11.10/32
exit
router rip
network 0.0.0.0/0
exit
router ldp
router-id 192.168.11.10
targeted-peer 192.168.10.10
exit
mpls l2-circuit v1 200 192.168.10.10 tagged
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 基线检查 | `show running-config`；`show ldp session` | 无本用例残留，邻居为初始状态 |
| 配置 | 配置生效 | 按 4.1 下发 | 命令均被接受，无 `% Invalid input` |
| 收敛 | 等待收敛 | 等待 DUTA / DUTB 的 `show ldp session` 包含 `OPERATIONAL` | 4.3 中的邻居、VPLS 或 VC 条件满足 |
| 收敛 | 等待收敛 | 等待 DUTB 的 `show mpls vc-table` 匹配 `200.*?192.168.10.10.*?Active` | 4.3 中的邻居、VPLS 或 VC 条件满足 |
| 发送 | 发送流量 | 执行 `show running-config interface PortD`，检查 stacking VLAN AC。 | 见 4.4 判据 |
| 观测 | 观测 / 判定 | 按 4.4 执行 | 配置、状态和转发符合预期 |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 配置 / 表项面 | `show running-config interface PortA` 或 `PortB` | 包含 stacking VLAN AC 配置 |
| 协议状态面 | `show ldp session`、`show mpls vc-table` | 邻居 `OPERATIONAL`，VC `Active` |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无 AC、VPLS、VPWS、raw vlan group、LDP、RIP、loopback、镜像残留 |

判定规则：

- 步骤 1：DUTA / DUTB 的 LDP 会话为 `OPERATIONAL`。
- 步骤 2：DUTB 的 VC 表项中 VC ID 200、对端 192.168.10.10 的状态为 `Active`。
- 步骤 3：DUTA / DUTB 的 `PortD` 运行配置均包含 `mpls-l2-circuit v1 vlan 100 stacking-vlan 200`。
- 步骤 4：清理后无 AC、VPWS、LDP、RIP、loopback 残留。

补充说明：

- 本用例验证 VPWS stacking VLAN AC 的控制面状态，不发送流量。
- VPWS stacking AC 应与 tagged 模式 PW 配合使用。

## 5. 清理

DUTA / DUTB：

```text
configure terminal
interface PortA
disable-ldp
switchport
exit
interface PortD
no mpls-l2-circuit v1 vlan 100 stacking-vlan 200
switchport mode access
exit
no interface loopback 0
no router rip
no router ldp
no mpls l2-circuit v1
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
| `0020` | `Pass` | 配置、观测与清理均符合预期 | 自动化执行日志 |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
