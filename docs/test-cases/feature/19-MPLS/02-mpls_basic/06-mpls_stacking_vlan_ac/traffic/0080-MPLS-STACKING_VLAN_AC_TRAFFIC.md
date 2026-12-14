# VPWS flex-vlan-range-group stacking VLAN AC 可双向转发用户 VLAN 报文并压入/弹出 stacking VLAN

## 1. 基本信息

- 用例编号：`0080`
- 用例标题：VPWS flex-vlan-range-group stacking VLAN AC 可双向转发用户 VLAN 报文并压入/弹出 stacking VLAN
- 所属特性 / 分组：`19-MPLS` / `02-mpls_basic/06-mpls_stacking_vlan_ac`
- 级别：P1
- 类型：流量

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | MPLS PE 设备（DUTA / DUTB），支持所需 VPLS / VPWS 实例、AC 与 VLAN 范围 |
| 软件版本 | 支持本文命令的 MPLS 版本 |
| License | 无 |
| 端口数量 | DUTA / DUTB 各至少 2 个接口（`PortA`、`PortD`） |
| 测试仪端口数量 | 2 个（StreamPort.A、StreamPort.B） |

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
| DUTA | PortD | 测试仪 | StreamPort.A |
| DUTB | PortA | DUTA | PortA |
| DUTB | PortD | 测试仪 | StreamPort.B |
| 测试仪 | StreamPort.A | DUTA | PortD |
| 测试仪 | StreamPort.B | DUTB | PortD |

## 3. 预置条件

### 3.1 初始状态

- 初始状态：DUTA / DUTB 接口为二层或三层默认态，VLAN、VPLS、VPWS、raw vlan group、LDP、RIP、loopback 均为空；测试仪端口已连接；默认清理现场，无需预先配置。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
mpls l2-circuit v1 200 192.168.11.10 tagged
raw vlan group 1 flex-vlan 10-30
interface PortA
no switchport
label-switching
ip address 8.8.8.1/24
enable-ldp
exit
interface PortD
switchport mode trunk
mpls-l2-circuit v1 flex-vlan-range-group 1 stacking-vlan 200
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
end
```

DUTB：

```text
configure terminal
mpls l2-circuit v1 200 192.168.10.10 tagged
raw vlan group 1 flex-vlan 10-30
interface PortA
no switchport
label-switching
ip address 8.8.8.2/24
enable-ldp
exit
interface PortD
switchport mode trunk
mpls-l2-circuit v1 flex-vlan-range-group 1 stacking-vlan 200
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
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 基线检查 | `show running-config`；`show ldp session` | 无本用例残留，邻居为初始状态 |
| 配置 | 配置生效 | 按 4.1 下发 | 命令均被接受，无 `% Invalid input` |
| 收敛 | 等待收敛 | 等待 DUTA / DUTB 的 `show ldp session` 包含 `OPERATIONAL` | 邻居 OPERATIONAL |
| 收敛 | 等待收敛 | 等待 DUTB 的 `show mpls vc-table` 匹配 `200.*?192.168.10.10.*?Active` | VC 表项 Active |
| 发送 | 发送流量 | 分别以 VLAN 10、20、30 从 StreamPort.A 向 StreamPort.B 发送 10 个报文 | 见 4.4 判据 |
| 发送 | 发送流量 | 以 VLAN 20 从 StreamPort.B 向 StreamPort.A 发送 10 个报文 | 见 4.4 判据 |
| 发送 | 发送流量 | 以范围外 VLAN 40 从 StreamPort.A 向 StreamPort.B 发送 10 个报文 | 见 4.4 判据 |
| 观测 | 观测与判定 | 按 4.4 执行 | 见 4.4 判据 |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |

### 4.3 流量参数

- 发送方式：测试仪
- 发送端口：StreamPort.A -> StreamPort.B
- 接收端口：StreamPort.B -> StreamPort.A
- 报文特征（含帧长）：以太网 + VLAN 10/20/30/40 + IPv4 1.1.1.1/2.2.2.2；帧长按测试仪默认
- 发送模式与速率：定量发送，10 个报文/流
- 发送数量 / 时长：每流 10 个报文，约 1 秒内完成

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | `show ldp session`、`show mpls vc-table` | 邻居 `OPERATIONAL`，VC `Active` |
| 表项 / 配置面 | `show running-config interface PortD` | 包含 stacking VLAN AC 配置 |
| 转发面 | StreamPort.A / B 抓包；抓包匹配 VLAN / MPLS 层 | 范围内每个 VLAN 命中 10 个；范围外命中 0 个；仅统计匹配流 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无 AC、VPLS、VPWS、raw vlan group、LDP、RIP、loopback、镜像残留 |

补充说明：

- 范围 AC 必须在 trunk 模式下配置。
- 范围外 VLAN 40 不匹配 AC，不应被 VPWS 转发。

## 5. 清理

DUTA：

```text
configure terminal
interface PortA
disable-ldp
switchport
exit
interface PortD
no mpls-l2-circuit v1 flex-vlan-range-group 1 stacking-vlan 200
switchport mode access
exit
no raw vlan group 1
no interface loopback 0
no router rip
no router ldp
no mpls l2-circuit v1
end
```

DUTB：

```text
configure terminal
interface PortA
disable-ldp
switchport
exit
interface PortD
no mpls-l2-circuit v1 flex-vlan-range-group 1 stacking-vlan 200
switchport mode access
exit
no raw vlan group 1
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

## 6. 执行与结果记录

- 结论：`Pass`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 协议状态面 | 见 4.4 判据 | 符合预期 | `Pass` | 自动化执行日志 |
| 表项 / 配置面 | 见 4.4 判据 | 符合预期 | `Pass` | 自动化执行日志 |
| 转发面 | 见 4.4 判据 | 符合预期 | `Pass` | 自动化执行日志 |
| 恢复 / 资源面 | 见 4.4 判据 | 符合预期 | `Pass` | 自动化执行日志 |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0080` | `Pass` | 配置、状态、转发与清理均符合预期 | 自动化执行日志 |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
