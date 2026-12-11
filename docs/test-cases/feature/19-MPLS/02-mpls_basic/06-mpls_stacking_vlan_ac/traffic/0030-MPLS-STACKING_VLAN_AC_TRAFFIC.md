# VPWS stacking VLAN AC 可双向转发用户 VLAN 报文并压入/弹出 stacking VLAN

> 依据 `../../../../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0030 | VPWS stacking VLAN AC 可双向转发用户 VLAN 报文并压入/弹出 stacking VLAN | `0030-MPLS-STACKING_VLAN_AC_TRAFFIC.test.ts` | P1 / 功能 | 待执行 |

## 1. 基本信息

- 用例编号：`0030`
- 所属特性 / 分组：`19-MPLS` / `02-mpls_basic/06-mpls_stacking_vlan_ac`
- 执行方式：自动化脚本
- 关联：`test/feature/19-MPLS/02-mpls_basic/06-mpls_stacking_vlan_ac/traffic/`

## 2. 组网与拓扑

```text
                         +--------+                   +--------+
                         |        |--PortA <=> PortA--|        |
 StreamPort.A <=> PortD--|  DUTA  |                   |  DUTB  |--PortD <=> StreamPort.B
                         |        |--PortC <=> PortC--|        |
                         +--------+                   +--------+
```

## 3. 预置条件

- 创建 VPWS `v1` / VC ID 200，tagged 封装与 LDP 邻居正常。
- PortD 为 trunk，配置 `mpls-l2-circuit v1 vlan 100 stacking-vlan 200`。
- 用户 VLAN 为 100，stacking VLAN 为 200。

## 4. 测试步骤与预期结果

1. DUTA/DUTB LDP 邻居 `OPERATIONAL`。
2. DUTB `show mpls vc-table` 匹配 Active。
3. DUTA/DUTB `show running-config interface <PortD>` 包含 `mpls-l2-circuit v1 vlan 100 stacking-vlan 200`。
4. StreamPort.A 发送 VLAN 100 报文 10 个，StreamPort.B 收到 10 个 VLAN 100 报文。
5. StreamPort.B 发送 VLAN 100 报文 10 个，StreamPort.A 收到 10 个 VLAN 100 报文。
6. 清理后无 AC、VPWS、LDP、RIP、loopback 残留。

## 5. 清理与恢复

```text
configure terminal
interface <PortA>
switchport
disable-ldp
exit
interface <PortD>
no mpls-l2-circuit v1 vlan 100 stacking-vlan 200
switchport mode access
exit
no interface loopback 0
no router rip
no router ldp
no mpls l2-circuit v1
end
```

## 6. 备注

- 入口方向由 AC 压入 stacking VLAN 200，出口方向由对端 AC 弹出 stacking VLAN 200。
- 若设备未正确压入 stacking VLAN，对端 AC 无法匹配，流量将无法转发。
