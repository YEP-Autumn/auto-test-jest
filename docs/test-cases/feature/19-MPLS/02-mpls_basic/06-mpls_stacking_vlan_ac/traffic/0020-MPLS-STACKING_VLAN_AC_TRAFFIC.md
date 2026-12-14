# 配置 flex-vlan-range-group stacking VLAN AC 后，范围 10-30 的报文均可压入并弹出 stacking VLAN 200

## 1. 基本信息

- 用例编号：`0020`
- 用例标题：配置 flex-vlan-range-group stacking VLAN AC 后，范围 10-30 的报文均可压入并弹出 stacking VLAN 200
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
raw vlan group 1 flex-vlan 10-30
interface PortA
no switchport
label-switching
ip address 11.11.9.1/24
enable-ldp
exit
interface PortD
switchport mode trunk
mpls-vpls v1 flex-vlan-range-group 1 stacking-vlan 200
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
raw vlan group 1 flex-vlan 10-30
interface PortA
no switchport
label-switching
ip address 11.11.9.2/24
enable-ldp
exit
interface PortD
switchport mode trunk
mpls-vpls v1 flex-vlan-range-group 1 stacking-vlan 200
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
| 收敛 | 等待收敛 | 等待 DUTA / DUTB 的 `show ldp session` 匹配对端地址与 `OPERATIONAL` | 邻居 OPERATIONAL |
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
| 协议状态面 | `show ldp session` | 邻居 `OPERATIONAL` |
| 表项 / 配置面 | `show running-config interface PortD` | 包含 stacking VLAN AC 配置 |
| 转发面 | StreamPort.A / B 抓包；抓包匹配 VLAN / MPLS 层 | 范围内每个 VLAN 命中 10 个；范围外命中 0 个；仅统计匹配流 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无 AC、VPLS、VPWS、raw vlan group、LDP、RIP、loopback、镜像残留 |

补充观测：

- DUTA/DUTB：`show running-config interface PortD` 包含 `mpls-vpls v1 flex-vlan-range-group 1 stacking-vlan 200`。
- StreamPort.A 分别发送 VLAN 10、20、30 报文，各 10 个；StreamPort.B 对应收到 10 个相同 VLAN 报文。
- StreamPort.B 发送 VLAN 20 报文 10 个，StreamPort.A 收到 10 个 VLAN 20 报文。
- StreamPort.A 发送范围外 VLAN 40 报文 10 个，StreamPort.B 收到 0 个。

补充说明：

- 使用 VLAN range 可以覆盖多个用户 VLAN 共享同一个 stacking VLAN 的场景。
- 若 stacking VLAN 压入/弹出不一致，VLAN 10、20、30 或反向 VLAN 20 流量会失败。

## 5. 清理

DUTA：

```text
configure terminal
interface PortA
switchport
disable-ldp
exit
interface PortD
no mpls-vpls v1 flex-vlan-range-group 1 stacking-vlan 200
switchport mode access
exit
no raw vlan group 1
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
no mpls-vpls v1 flex-vlan-range-group 1 stacking-vlan 200
switchport mode access
exit
no raw vlan group 1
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
| `0020` | `Pass` | 配置、状态、转发与清理均符合预期 | 自动化执行日志 |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
