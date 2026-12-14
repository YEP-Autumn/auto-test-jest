# flex-vlan-range-group stacking VLAN AC 配置 control-word 后 PW 携带控制字并转发范围内用户 VLAN 报文

> 依据 `../../../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0110 | flex-vlan-range-group stacking VLAN AC 配置 control-word 后 PW 携带控制字并转发范围内用户 VLAN 报文 | `0110-MPLS-STACKING_VLAN_AC_TRAFFIC.test.ts` | P1 / 功能 | 待执行 |

## 1. 基本信息

- 用例编号：`0110`
- 用例标题：flex-vlan-range-group stacking VLAN AC 配置 control-word 后 PW 携带控制字并转发范围内用户 VLAN 报文
- 所属特性 / 分组：`19-MPLS` / `02-mpls_basic/06-mpls_stacking_vlan_ac`
- 级别 / 类型：P1 / 功能
- 执行方式：自动化脚本
- 关联：`test/feature/19-MPLS/02-mpls_basic/06-mpls_stacking_vlan_ac/traffic/`

### 1.1 标准依据

| 标准 / 文档 | 条款 | 本用例验证的要求 |
| --- | --- | --- |
| 设备配置指导 | 19-MPLS MPLS 对应章节 | flex-vlan-range-group stacking VLAN AC 配置与转发 |
| 设备命令参考 | `vpls-peer ... control-word` | PW 携带控制字；`show mpls vpls detail` 的 C-Word 列 |
| 设备命令参考 | `mpls-vpls ... flex-vlan-range-group ... stacking-vlan` | 命令参数、回显与删除行为 |

### 1.2 能力前提

| 项 | 要求 | 说明 |
| --- | --- | --- |
| 设备 profile | `mpls` | 特性在当前 profile 可用 |
| 端口形态 | DUTA/DUTB 各至少 2 个三层/二层接口 | 脚本使用 PortA、PortB、PortD |
| 测试仪 | StreamPort.A / StreamPort.B / StreamPort.C | 支持 VLAN 报文发送、抓包与镜像抓包 |

## 2. 组网与拓扑

```text
                         +--------+                   +--------+
                         |        |--PortA <=> PortA--|        |
 StreamPort.A <=> PortD--|  DUTA  |                   |  DUTB  |--PortD <=> StreamPort.B
 StreamPort.C <=> PortB--|        |                   |        |
                         +--------+                   +--------+
```

内置拓扑：`LinkConstraint.two_devices_topo_links_type_3`。DUTA 将 NNI 口 PortA
出方向报文镜像到 PortB，由 StreamPort.C 抓取 PW 封装报文。

## 3. 预置条件

### 3.1 协议基线参数

| 参数 | 取值 | 说明 |
| --- | --- | --- |
| Router ID | 11.11.1.1 / 11.11.4.4 | LDP 邻居 |
| 用户 VLAN 范围 | 10-30 | `raw vlan group 1 flex-vlan 10-30` |
| Stacking VLAN | 200 | AC 外层压入的 VLAN |
| VPLS VC | v1 / VC ID 100 | tagged 封装，PW 携带 control-word |

### 3.2 初始状态

- PortA 为三层接口，未配置 MPLS/LDP。
- PortD 为二层 access/trunk 默认态，未配置 AC。
- 设备无 raw vlan group、VPLS v1、loopback0、RIP、LDP、monitor session 残留。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
raw vlan group 1 flex-vlan 10-30
interface <PortA>
no switchport
label-switching
ip address 11.11.9.1/24
enable-ldp
exit
interface <PortD>
switchport mode trunk
mpls-vpls v1 flex-vlan-range-group 1 stacking-vlan 200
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

DUTB：与 DUTA 对称配置，地址分别为 `11.11.9.2/24`、`11.11.4.4/32`，
`vpls-peer 11.11.1.1 tagged control-word`。

镜像配置（DUTA）：

```text
configure terminal
monitor session 1 destination interface <PortB>
monitor session 1 source interface <PortA> tx
end
```

### 4.2 等待

- DUTA：`show ldp session` 匹配 `11.11.4.4.*?OPERATIONAL`。
- DUTB：`show ldp session` 匹配 `11.11.1.1.*?OPERATIONAL`。
- DUTA/DUTB：`show mpls vpls detail` 中 peer 为 `TAG` 且 C-Word 列为 `Enable`。

### 4.3 观测与预期

- DUTA/DUTB：`show running-config interface <PortD>` 包含
  `mpls-vpls v1 flex-vlan-range-group 1 stacking-vlan 200`。
- 用户 VLAN 10、20、30 各发送 10 个报文：
  - StreamPort.C（DUTA NNI 镜像）各收到 10 个 PW 报文，MPLS 栈底之后带 4B 控制字，
    再为 stacking VLAN 200 + 对应用户 VLAN；
  - StreamPort.B 各收到 10 个对应用户 VLAN 报文，且仅 1 层 VLAN。
- StreamPort.B 发送 VLAN 20 报文 10 个，StreamPort.A 收到 10 个用户 VLAN 20 报文。
- StreamPort.A 发送范围外 VLAN 40 报文 10 个，StreamPort.B 收到 0 个。

### 4.4 判定标准

- 配置命令均被接受，`show mpls vpls detail` 的 C-Word 列为 `Enable`。
- 镜像报文在 MPLS 栈底后携带控制字，控制字与 stacking VLAN 顺序正确。
- 范围内 VLAN 10/20/30 双向转发无丢包，范围外 VLAN 40 不转发。
- 清理后无 AC、raw vlan group、VPLS、LDP、RIP、loopback、镜像会话残留。

## 5. 清理与恢复

DUTA：

```text
configure terminal
no monitor session 1
interface <PortA>
switchport
disable-ldp
exit
interface <PortD>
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
interface <PortA>
switchport
disable-ldp
exit
interface <PortD>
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

## 6. 备注

- 入口方向由 AC 压入 stacking VLAN 200，出口方向由 AC 弹出 stacking VLAN 200。
- `control-word` 使 PW 在 MPLS 栈底之后额外携带 4B 控制字，再封装内层以太网帧。
- 抓包解码通过“MPLS 栈底后 4B 是否为 0 且后续 EtherType 已知”识别控制字，因此用例
  刻意选择首字节为 `0x00`、第二个字节非 `0` 的用户 MAC，避免误判。
