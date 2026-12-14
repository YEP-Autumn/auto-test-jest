# VPWS flex-vlan-range-group stacking VLAN AC 使用镜像抓包验证 NNI 出方向压入 stacking VLAN

> 依据 `../../../../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0090 | VPWS flex-vlan-range-group stacking VLAN AC 使用镜像抓包验证 NNI 出方向压入 stacking VLAN | `0090-MPLS-STACKING_VLAN_AC_TRAFFIC.test.ts` | P1 / 功能 | 待执行 |

## 1. 基本信息

- 用例编号：`0090`
- 用例标题：VPWS flex-vlan-range-group stacking VLAN AC 使用镜像抓包验证 NNI 出方向压入 stacking VLAN
- 所属特性 / 分组：`19-MPLS` / `02-mpls_basic/06-mpls_stacking_vlan_ac`
- 级别 / 类型：P1 / 功能
- 执行方式：自动化脚本
- 关联：`test/feature/19-MPLS/02-mpls_basic/06-mpls_stacking_vlan_ac/traffic/`

### 1.1 标准依据

| 标准 / 文档 | 条款 | 本用例验证的要求 |
| --- | --- | --- |
| 设备配置指导 | 19-MPLS MPLS 对应章节 | 范围 AC 入口压入、NNI 出方向封装 |
| 设备命令参考 | `mpls-l2-circuit ... flex-vlan-range-group ... stacking-vlan` | 范围 AC 匹配与 stacking VLAN 压入 |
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
| Router ID | 192.168.10.10 / 192.168.11.10 | LDP 邻居 |
| 用户 VLAN 范围 | 10-30 | 范围 AC 匹配 |
| Stacking VLAN | 200 | AC 入口压入的外层 VLAN |
| VPWS VC | v1 / VC ID 200 | tagged 封装 |

### 3.2 初始状态

- PortA 为三层接口，未配置 MPLS/LDP。
- PortD 为二层 trunk 默认态，未配置 AC。
- PortB 未配置镜像目的口。
- 设备无 VPWS v1、monitor session 1、loopback0、RIP、LDP、raw vlan group 残留。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
raw vlan group 1 flex-vlan 10-30
interface <PortA>
no switchport
label-switching
ip address 8.8.8.1/24
enable-ldp
exit
interface <PortD>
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
exit
mpls l2-circuit v1 200 192.168.11.10 tagged
end
```

DUTB：与 DUTA 对称配置，地址分别为 `8.8.8.2/24`、`192.168.11.10/32`，VPWS peer 指向 `192.168.10.10`。

镜像：

```text
configure terminal
monitor session 1 destination interface <PortB>
monitor session 1 source interface <PortA> tx
end
```

### 4.2 等待

- DUTA/DUTB：`show ldp session` 匹配 `OPERATIONAL`。
- DUTB：`show mpls vc-table` 匹配 `200.*?192.168.10.10.*?Active`。

### 4.3 观测与预期

- DUTA/DUTB：`show running-config interface <PortD>` 包含 `mpls-l2-circuit v1 flex-vlan-range-group 1 stacking-vlan 200`。
- 分别以 VLAN 10、20、30 从 StreamPort.A 发送 10 个报文。
- StreamPort.C 抓取 DUTA NNI 出方向镜像报文，每个 VLAN 期望 10 个报文包含：
  - 外层以太网类型 `0x8847`（MPLS）；
  - MPLS 栈底标签（允许携带 PW 控制字）；
  - 外层 stacking VLAN 200；
  - 内层对应用户 VLAN；
  - 原始 IPv4 报文。
- StreamPort.B 对应收到 10 个仅保留原用户 VLAN 的报文。
- 范围外 VLAN 40 从 StreamPort.A 发送 10 个报文：
  - StreamPort.C 收到 0 个该 VLAN 的 PW 封装镜像报文；
  - StreamPort.B 收到 0 个该 VLAN 的用户报文。

### 4.4 判定标准

- 配置命令均被接受，运行配置包含范围 stacking VLAN AC。
- 范围内不同用户 VLAN 的 NNI 出方向镜像报文均携带 stacking VLAN 200 和各自用户 VLAN。
- DUTB AC 出口仅保留对应用户 VLAN。
- 范围外 VLAN 40 未被 AC 匹配，NNI 出方向与对端出口接收数量均为 0。
- 清理后无 AC、VPWS、镜像会话、LDP、RIP、loopback、raw vlan group 残留。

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

DUTB：清理除 `no monitor session 1` 外的相同对象。

## 6. 备注

- 范围 AC 必须在 trunk 模式下配置。
- 镜像源方向使用 `tx`，只关注 NNI 出方向报文。
- 抓包断言按 MPLS、stacking VLAN、用户 VLAN 的顺序匹配，不依赖具体标签值和是否携带控制字。
- 发送报文 MAC 首字节为 `0x00`、第二字节非 0，避免 MPLS 栈底后的内层以太网头被误判为 PW 控制字。
