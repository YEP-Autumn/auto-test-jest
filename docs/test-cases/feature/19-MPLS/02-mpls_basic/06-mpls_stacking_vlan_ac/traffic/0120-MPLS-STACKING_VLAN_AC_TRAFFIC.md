# VPLS stacking VLAN AC 配置 control-word 后同一接口多用户 VLAN 均可携带控制字并正常转发

## 1. 基本信息

- 用例编号：`0120`
- 用例标题：VPLS stacking VLAN AC 配置 control-word 后同一接口多用户 VLAN 均可携带控制字并正常转发
- 所属特性 / 分组：`19-MPLS` / `02-mpls_basic/06-mpls_stacking_vlan_ac`
- 级别：P1
- 类型：流量

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | MPLS PE 设备（DUTA / DUTB），支持所需 VPLS / VPWS 实例、AC 与 VLAN 范围，支持 `monitor session` NNI tx 镜像 |
| 软件版本 | 支持本文命令的 MPLS 版本 |
| License | 无 |
| 端口数量 | DUTA 至少 3 个接口（`PortA`、`PortB`、`PortD`），DUTB 至少 2 个（`PortA`、`PortD`） |
| 测试仪端口数量 | 3 个（StreamPort.A、StreamPort.B、StreamPort.C） |

## 2. 组网与拓扑

```text
                         +--------+                   +--------+
 StreamPort.A <=> PortD--|        |--PortA <=> PortA--|        |
                         |  DUTA  |                   |  DUTB  |--PortD <=> StreamPort.B
 StreamPort.C <=> PortB--|        |                   |        |
                         +--------+                   +--------+
```

| 设备 | 接口 | 对端设备 | 对端接口 |
| --- | --- | --- | --- |
| DUTA | PortA | DUTB | PortA |
| DUTA | PortB | 测试仪 | StreamPort.C |
| DUTA | PortD | 测试仪 | StreamPort.A |
| DUTB | PortA | DUTA | PortA |
| DUTB | PortD | 测试仪 | StreamPort.B |

## 3. 预置条件

### 3.1 初始状态

- 初始状态：DUTA / DUTB 接口为二层或三层默认态，VLAN、VPLS、VPWS、raw vlan group、LDP、RIP、loopback 均为空；测试仪端口已连接；默认清理现场，无需预先配置。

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
mpls-vpls v1 vlan 100 stacking-vlan 400
mpls-vpls v1 vlan 200 stacking-vlan 400
mpls-vpls v1 vlan 300 stacking-vlan 500
exit
interface loopback0
ip address 11.11.1.1/32
exit
mpls vpls v1 100
vpls-peer 11.11.4.4 tagged control-word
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
mpls-vpls v1 vlan 100 stacking-vlan 400
mpls-vpls v1 vlan 200 stacking-vlan 400
mpls-vpls v1 vlan 300 stacking-vlan 500
exit
interface loopback0
ip address 11.11.4.4/32
exit
mpls vpls v1 100
vpls-peer 11.11.1.1 tagged control-word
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

DUTA 镜像：

```text
configure terminal
monitor session 1 destination interface PortB
monitor session 1 source interface PortA tx
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 基线检查 | `show running-config`；`show ldp session` | 无本用例残留，邻居为初始状态 |
| 配置 | 配置生效 | 按 4.1 下发 | 命令均被接受，无 `% Invalid input` |
| 收敛 | 等待收敛 | 等待 DUTA / DUTB 的 LDP 会话为 `OPERATIONAL`，且 `show mpls vpls detail` 的 C-Word 列为 `Enable` | 邻居 OPERATIONAL，C-Word 为 Enable |
| 配置 | 配置镜像 | 在 DUTA 配置 `monitor session 1`，将 `PortA` 出方向镜像到 `PortB` | 镜像会话建立 |
| 发送 | 发送流量 | 分别以 VLAN 100、200、300 从 StreamPort.A 发送 10 个报文 | 见 4.4 判据 |
| 发送 | 发送流量 | 分别以 VLAN 100、200、300 从 StreamPort.B 发送 10 个报文 | 见 4.4 判据 |
| 发送 | 发送流量 | 从 StreamPort.A 发送未配置 AC 的 VLAN 600 报文 10 个 | 见 4.4 判据 |
| 观测 | 观测与判定 | 按 4.4 执行 | 见 4.4 判据 |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |

### 4.3 流量参数

- 发送方式：测试仪
- 发送端口：StreamPort.A -> DUTA AC
- 接收端口：StreamPort.C 抓 NNI tx 镜像；StreamPort.B 收对端出口
- 报文特征（含帧长）：以太网 + VLAN 100/200/300/600 + IPv4 1.1.1.1/2.2.2.2；帧长按测试仪默认
- 发送模式与速率：定量发送，10 个报文/流
- 发送数量 / 时长：每流 10 个报文，约 1 秒内完成

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | `show ldp session`、`show ldp vpls` | 邻居 `OPERATIONAL`，VPLS `Up` |
| 表项 / 配置面 | `show running-config interface PortD` | 包含 stacking VLAN AC 配置；C-Word 为 Enable |
| 报文面 | StreamPort.C 抓包 | 镜像报文在 MPLS 栈底后携带控制字，且 stacking VLAN 映射正确（400/400/500） |
| 转发面 | StreamPort.A / B / C 抓包；抓包匹配 VLAN / MPLS 层 | 三个用户 VLAN 双向各命中 10 个；镜像均带 4B 控制字；VLAN 600 命中 0 个；仅统计匹配流 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无 AC、VPLS、VPWS、raw vlan group、LDP、RIP、loopback、镜像残留 |

补充观测：

- DUTA/DUTB：`show running-config interface PortD` 同时包含
  `mpls-vpls v1 vlan 100 stacking-vlan 400`、
  `mpls-vpls v1 vlan 200 stacking-vlan 400`、
  `mpls-vpls v1 vlan 300 stacking-vlan 500`。
- 用户 VLAN 100、200、300 正向各发送 10 个报文：
  - StreamPort.C（DUTA NNI 镜像）各收到 10 个 PW 报文，MPLS 栈底之后带 4B 控制字，
    再为对应 stacking VLAN（100/200 为 400，300 为 500）+ 用户 VLAN；
  - StreamPort.B 各收到 10 个对应用户 VLAN 报文，且仅 1 层 VLAN。
- 用户 VLAN 100、200、300 反向各发送 10 个报文，StreamPort.A 各收到 10 个对应
  用户 VLAN 报文。
- StreamPort.A 发送未配置 AC 的 VLAN 600 报文 10 个，StreamPort.B 收到 0 个。

补充说明：

- 同一 AC 接口可配置多个用户 VLAN，stacking VLAN 允许复用。
- `control-word` 使 PW 在 MPLS 栈底之后额外携带 4B 控制字，再封装内层以太网帧。
- 抓包解码通过“MPLS 栈底后 4B 是否为 0 且后续 EtherType 已知”识别控制字，因此用例刻意选择首字节为 `0x00`、第二个字节非 0 的用户 MAC，避免误判。

## 5. 清理

DUTA：

```text
configure terminal
no monitor session 1
interface PortA
switchport
disable-ldp
exit
interface PortD
no mpls-vpls v1 vlan 100 stacking-vlan 400
no mpls-vpls v1 vlan 200 stacking-vlan 400
no mpls-vpls v1 vlan 300 stacking-vlan 500
switchport mode access
exit
no interface loopback 0
no mpls vpls v1
no router rip
no router ldp
end
```

DUTB：

```text
configure terminal
interface PortA
switchport
disable-ldp
exit
interface PortD
no mpls-vpls v1 vlan 100 stacking-vlan 400
no mpls-vpls v1 vlan 200 stacking-vlan 400
no mpls-vpls v1 vlan 300 stacking-vlan 500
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
show running-config | include monitor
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
| 报文面 | 见 4.4 判据 | 符合预期 | `Pass` | 自动化执行日志 |
| 转发面 | 见 4.4 判据 | 符合预期 | `Pass` | 自动化执行日志 |
| 恢复 / 资源面 | 见 4.4 判据 | 符合预期 | `Pass` | 自动化执行日志 |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0120` | `Pass` | 配置、状态、转发与清理均符合预期 | 自动化执行日志 |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
