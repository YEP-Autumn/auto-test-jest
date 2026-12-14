# VPLS stacking VLAN AC 配置 control-word 后同一接口多用户 VLAN 均可携带控制字并正常转发

> 依据 `../../../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0120 | VPLS stacking VLAN AC 配置 control-word 后同一接口多用户 VLAN 均可携带控制字并正常转发 | `0120-MPLS-STACKING_VLAN_AC_TRAFFIC.test.ts` | P1 / 功能 | 待执行 |

## 1. 基本信息

- 用例编号：`0120`
- 用例标题：VPLS stacking VLAN AC 配置 control-word 后同一接口多用户 VLAN 均可携带控制字并正常转发
- 所属特性 / 分组：`19-MPLS` / `02-mpls_basic/06-mpls_stacking_vlan_ac`
- 级别 / 类型：P1 / 功能
- 执行方式：自动化脚本
- 关联：`test/feature/19-MPLS/02-mpls_basic/06-mpls_stacking_vlan_ac/traffic/`

### 1.1 标准依据

| 标准 / 文档 | 条款 | 本用例验证的要求 |
| --- | --- | --- |
| 设备配置指导 | 19-MPLS MPLS 对应章节 | 同一接口多用户 VLAN 的 stacking VLAN AC 配置与转发 |
| 设备命令参考 | `vpls-peer ... control-word` | PW 携带控制字；`show mpls vpls detail` 的 C-Word 列 |
| 设备命令参考 | `mpls-vpls ... vlan ... stacking-vlan` | 多 VLAN 映射命令参数、回显与删除行为 |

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
| 用户 VLAN | 100 / 200 / 300 | 同一 AC 接口上的多个用户 VLAN |
| Stacking VLAN | 400 / 400 / 500 | 100/200 复用 400，300 使用 500 |
| VPLS VC | v1 / VC ID 100 | tagged 封装，PW 携带 control-word |

### 3.2 初始状态

- PortA 为三层接口，未配置 MPLS/LDP。
- PortD 为二层 access/trunk 默认态，未配置 AC。
- 设备无 VPLS v1、loopback0、RIP、LDP、monitor session 残留。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
interface <PortA>
no switchport
label-switching
ip address 11.11.9.1/24
enable-ldp
exit
interface <PortD>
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

DUTB：与 DUTA 对称配置，地址分别为 `11.11.9.2/24`、`11.11.4.4/32`，
三条 AC 配置相同，`vpls-peer 11.11.1.1 tagged control-word`。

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
- DUTA/DUTB：`show ldp vpls` 匹配 `Up`。
- DUTA/DUTB：`show mpls vpls detail` 中 peer 为 `TAG` 且 C-Word 列为 `Enable`。

### 4.3 观测与预期

- DUTA/DUTB：`show running-config interface <PortD>` 同时包含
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

### 4.4 判定标准

- 配置命令均被接受，`show mpls vpls detail` 的 C-Word 列为 `Enable`。
- 镜像报文在 MPLS 栈底后携带控制字，且 stacking VLAN 映射正确（400/400/500）。
- 多用户 VLAN 双向转发均无丢包，未配置 AC 的 VLAN 600 不转发。
- 清理后无 AC、VPLS、LDP、RIP、loopback、镜像会话残留。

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
interface <PortA>
switchport
disable-ldp
exit
interface <PortD>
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

## 6. 备注

- 同一 AC 接口可配置多个用户 VLAN，stacking VLAN 允许复用。
- `control-word` 使 PW 在 MPLS 栈底之后额外携带 4B 控制字，再封装内层以太网帧。
- 抓包解码通过“MPLS 栈底后 4B 是否为 0 且后续 EtherType 已知”识别控制字，因此用例
  刻意选择首字节为 `0x00`、第二个字节非 `0` 的用户 MAC，避免误判。
