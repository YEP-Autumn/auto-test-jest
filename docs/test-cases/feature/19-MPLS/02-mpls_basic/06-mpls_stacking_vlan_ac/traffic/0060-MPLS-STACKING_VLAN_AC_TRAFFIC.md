# VPLS stacking VLAN AC 支持同一接口配置多个用户 VLAN，用户 VLAN 不同且 stacking VLAN 可相同

> 依据 `../../../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0060 | VPLS stacking VLAN AC 支持同一接口配置多个用户 VLAN，用户 VLAN 不同且 stacking VLAN 可相同 | `0060-MPLS-STACKING_VLAN_AC_TRAFFIC.test.ts` | P1 / 功能 | 待执行 |

## 1. 基本信息

- 用例编号：`0060`
- 用例标题：VPLS stacking VLAN AC 支持同一接口配置多个用户 VLAN，用户 VLAN 不同且 stacking VLAN 可相同
- 所属特性 / 分组：`19-MPLS` / `02-mpls_basic/06-mpls_stacking_vlan_ac`
- 级别 / 类型：P1 / 功能
- 执行方式：自动化脚本
- 关联：`test/feature/19-MPLS/02-mpls_basic/06-mpls_stacking_vlan_ac/traffic/`

### 1.1 标准依据

| 标准 / 文档 | 条款 | 本用例验证的要求 |
| --- | --- | --- |
| 设备配置指导 | 19-MPLS MPLS 对应章节 | 同一 AC 接口配置多个 stacking VLAN AC |
| 设备命令参考 | `mpls-vpls ... stacking-vlan` | 多条用户 VLAN 映射的配置、回显与删除行为 |

### 1.2 能力前提

| 项 | 要求 | 说明 |
| --- | --- | --- |
| 设备 profile | `mpls` | 特性在当前 profile 可用 |
| 端口形态 | DUTA/DUTB 各至少 2 个三层/二层接口 | 脚本使用 PortA、PortD |
| 测试仪 | StreamPort.A / StreamPort.B | 支持多个 VLAN 报文发送与抓包 |

## 2. 组网与拓扑

```text
                         +--------+                   +--------+
                         |        |--PortA <=> PortA--|        |
 StreamPort.A <=> PortD--|  DUTA  |                   |  DUTB  |--PortD <=> StreamPort.B
                         |        |--PortC <=> PortC--|        |
                         +--------+                   +--------+
```

内置拓扑：`LinkConstraint.two_devices_topo_links_type_1`。

## 3. 预置条件

### 3.1 协议基线参数

| 参数 | 取值 | 说明 |
| --- | --- | --- |
| Router ID | 11.11.1.1 / 11.11.4.4 | LDP 邻居 |
| 用户 VLAN | 100、200、300 | AC 匹配 VLAN，互不相同 |
| Stacking VLAN | 400、400、500 | 100/200 复用 400，300 使用 500 |
| VPLS VC | v1 / VC ID 100 | tagged 封装 |

### 3.2 初始状态

- PortA 为三层接口，未配置 MPLS/LDP。
- PortD 为二层 access/trunk 默认态，未配置 AC。
- 设备无 VPLS v1、loopback0、RIP、LDP 进程残留。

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

DUTB：与 DUTA 对称配置，地址分别为 `11.11.9.2/24`、`11.11.4.4/32`，VPLS peer 指向 `11.11.1.1`。

### 4.2 等待

- DUTA：`show ldp session` 匹配 `11.11.4.4.*?OPERATIONAL`。
- DUTB：`show ldp session` 匹配 `11.11.1.1.*?OPERATIONAL`。
- DUTA/DUTB：`show ldp vpls` 匹配 `Up`。

### 4.3 观测与预期

- DUTA/DUTB：`show running-config interface <PortD>` 同时包含三条 stacking VLAN AC 配置。
- 分别以 VLAN 100、200、300 从 StreamPort.A 发送 10 个报文，StreamPort.B 均收到 10 个同 VLAN 报文。
- 分别以 VLAN 100、200、300 从 StreamPort.B 发送 10 个报文，StreamPort.A 均收到 10 个同 VLAN 报文。
- StreamPort.A 发送未匹配的 VLAN 600 报文 10 个，StreamPort.B 收到 0 个。

### 4.4 判定标准

- 同一接口上的多条 stacking VLAN AC 配置均被接受并正确回显。
- 用户 VLAN 互不相同的报文均按各自映射压入/弹出 stacking VLAN 并双向转发。
- 未配置 AC 的 VLAN 不被 VPLS 转发。
- 清理后无 AC、VPLS、LDP、RIP、loopback 残留。

## 5. 清理与恢复

DUTA / DUTB：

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

- 本用例重点验证多个用户 VLAN 的 AC 映射共存，以及 stacking VLAN 可以重复使用。
- 用户 VLAN 不能重复，否则无法区分 AC 匹配关系。
