# 配置 flex-vlan-range-group stacking VLAN AC 后，范围 10-30 的报文均可压入并弹出 stacking VLAN 200

> 依据 `../../../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0020 | 配置 flex-vlan-range-group stacking VLAN AC 后，范围 10-30 的报文均可压入并弹出 stacking VLAN 200 | `0020-MPLS-STACKING_VLAN_AC_TRAFFIC.test.ts` | P1 / 功能 | 待执行 |

## 1. 基本信息

- 用例编号：`0020`
- 用例标题：配置 flex-vlan-range-group stacking VLAN AC 后，范围 10-30 的报文均可压入并弹出 stacking VLAN 200
- 所属特性 / 分组：`19-MPLS` / `02-mpls_basic/06-mpls_stacking_vlan_ac`
- 级别 / 类型：P1 / 功能
- 执行方式：自动化脚本
- 关联：`test/feature/19-MPLS/02-mpls_basic/06-mpls_stacking_vlan_ac/traffic/`

### 1.1 标准依据

| 标准 / 文档 | 条款 | 本用例验证的要求 |
| --- | --- | --- |
| 设备配置指导 | 19-MPLS MPLS 对应章节 | VLAN range stacking VLAN AC 配置与转发 |
| 设备命令参考 | `mpls-vpls ... flex-vlan-range-group ... stacking-vlan` | 命令参数、回显与删除行为 |

### 1.2 能力前提

| 项 | 要求 | 说明 |
| --- | --- | --- |
| 设备 profile | `mpls` | 特性在当前 profile 可用 |
| 端口形态 | DUTA/DUTB 各至少 2 个三层/二层接口 | 脚本使用 PortA、PortD |
| 测试仪 | StreamPort.A / StreamPort.B | 支持 VLAN 报文发送与抓包 |
| 规格 | 支持 `raw vlan group` 范围 10-30 | 不支持时标记 Blocked |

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
| VLAN range | 10-30 | raw vlan group 1 |
| Stacking VLAN | 200 | AC 外层压入的 VLAN |
| VPLS VC | v1 / VC ID 100 | tagged 封装 |

### 3.2 初始状态

- PortA 为三层接口，未配置 MPLS/LDP。
- PortD 为二层 access/trunk 默认态，未配置 AC。
- 设备无 VPLS v1、raw vlan group 1、loopback0、RIP、LDP 进程残留。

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

### 4.3 观测与预期

- DUTA/DUTB：`show running-config interface <PortD>` 包含 `mpls-vpls v1 flex-vlan-range-group 1 stacking-vlan 200`。
- StreamPort.A 分别发送 VLAN 10、20、30 报文，各 10 个；StreamPort.B 对应收到 10 个相同 VLAN 报文。
- StreamPort.B 发送 VLAN 20 报文 10 个，StreamPort.A 收到 10 个 VLAN 20 报文。
- StreamPort.A 发送范围外 VLAN 40 报文 10 个，StreamPort.B 收到 0 个。

### 4.4 判定标准

- 配置命令均被接受，运行配置包含 flex-vlan-range-group stacking VLAN AC。
- 范围边界 VLAN 10、30 和中间值 VLAN 20 均双向正常转发。
- 范围外 VLAN 40 不转发。
- 清理后无 AC、raw vlan group、VPLS、LDP、RIP、loopback 残留。

## 5. 清理与恢复

DUTA / DUTB：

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

- 使用 VLAN range 可以覆盖多个用户 VLAN 共享同一个 stacking VLAN 的场景。
- 若 stacking VLAN 压入/弹出不一致，VLAN 10、20、30 或反向 VLAN 20 流量会失败。
