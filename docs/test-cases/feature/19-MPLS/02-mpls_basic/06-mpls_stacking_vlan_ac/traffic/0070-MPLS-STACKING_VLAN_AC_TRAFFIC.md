# VPLS stacking VLAN AC 多用户 VLAN 镜像验证 NNI 出方向分别压入对应 stacking VLAN

> 依据 `../../../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0070 | VPLS stacking VLAN AC 多用户 VLAN 镜像验证 NNI 出方向分别压入对应 stacking VLAN | `0070-MPLS-STACKING_VLAN_AC_TRAFFIC.test.ts` | P1 / 功能 | 待执行 |

## 1. 基本信息

- 用例编号：`0070`
- 用例标题：VPLS stacking VLAN AC 多用户 VLAN 镜像验证 NNI 出方向分别压入对应 stacking VLAN
- 所属特性 / 分组：`19-MPLS` / `02-mpls_basic/06-mpls_stacking_vlan_ac`
- 级别 / 类型：P1 / 功能
- 执行方式：自动化脚本
- 关联：`test/feature/19-MPLS/02-mpls_basic/06-mpls_stacking_vlan_ac/traffic/`

### 1.1 标准依据

| 标准 / 文档 | 条款 | 本用例验证的要求 |
| --- | --- | --- |
| 设备配置指导 | 19-MPLS MPLS 对应章节 | 多用户 VLAN 的 stacking VLAN AC 入口封装 |
| 设备命令参考 | `mpls-vpls ... stacking-vlan` | 多条用户 VLAN 映射与 stacking VLAN 压入 |
| 设备命令参考 | `monitor session` | 端口镜像源/目的与方向配置 |

### 1.2 能力前提

| 项 | 要求 | 说明 |
| --- | --- | --- |
| 设备 profile | `mpls` | 特性在当前 profile 可用 |
| 端口形态 | DUTA 至少 3 个可配置接口，DUTB 至少 2 个 | 脚本使用 PortA、PortB、PortD |
| 测试仪 | StreamPort.A / StreamPort.B / StreamPort.C | A 发送、C 抓镜像、B 验证对端弹出 |
| 镜像能力 | 支持 NNI 出方向 `tx` 镜像 | DUTA PortA 出方向镜像到 PortB |

## 2. 组网与拓扑

```text
                         +--------+                   +--------+
 StreamPort.A <=> PortD--|        |--PortA <=> PortA--|        |
                         |  DUTA  |                   |  DUTB  |--PortD <=> StreamPort.B
 StreamPort.C <=> PortB--|        |                   |        |
                         +--------+                   +--------+
```

内置拓扑：`LinkConstraint.two_devices_topo_links_type_3`。

- DUTA PortD 为 AC，接入 StreamPort.A。
- DUTA PortA 为 NNI，连接 DUTB PortA。
- DUTA PortB 为镜像目的口，连接 StreamPort.C。
- DUTB PortD 为对端 AC，连接 StreamPort.B。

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
- PortD 为二层 trunk 默认态，未配置 AC。
- PortB 未配置镜像目的口。
- 设备无 VPLS v1、monitor session 1、loopback0、RIP、LDP 进程残留。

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

镜像：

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

### 4.3 观测与预期

- DUTA/DUTB：`show running-config interface <PortD>` 同时包含三条 stacking VLAN AC 配置。
- 逐个用户 VLAN 发送 10 个报文，StreamPort.C 抓取 DUTA NNI 出方向镜像报文：
  - VLAN 100：MPLS + stacking VLAN 400 + 用户 VLAN 100；
  - VLAN 200：MPLS + stacking VLAN 400 + 用户 VLAN 200；
  - VLAN 300：MPLS + stacking VLAN 500 + 用户 VLAN 300。
- 每个用户 VLAN 在 StreamPort.B 均收到 10 个仅保留原用户 VLAN 的报文。

### 4.4 判定标准

- 同一接口上的多条 stacking VLAN AC 配置均被接受并正确回显。
- 不同用户 VLAN 的 NNI 出方向报文分别携带其配置的 stacking VLAN；复用相同 stacking VLAN 的映射均正确。
- DUTB AC 出口仅保留对应用户 VLAN。
- 清理后无 AC、VPLS、镜像会话、LDP、RIP、loopback 残留。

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

DUTB：清理除 `no monitor session 1` 外的相同对象。

## 6. 备注

- 镜像源方向使用 `tx`，只关注 NNI 出方向报文。
- 抓包断言按 MPLS、stacking VLAN、用户 VLAN 的顺序匹配，不依赖具体标签值。
- 发送报文 MAC 首字节为 `0x00`、第二字节非 0，避免 MPLS 栈底后的内层以太网头被误判为 PW 控制字。
