# VPWS flex-vlan-range-group stacking VLAN AC 可双向转发用户 VLAN 报文并压入/弹出 stacking VLAN

> 依据 `../../../../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0080 | VPWS flex-vlan-range-group stacking VLAN AC 可双向转发用户 VLAN 报文并压入/弹出 stacking VLAN | `0080-MPLS-STACKING_VLAN_AC_TRAFFIC.test.ts` | P1 / 功能 | 待执行 |

## 1. 基本信息

- 用例编号：`0080`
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
- `raw vlan group 1 flex-vlan 10-30`。
- PortD 为 trunk，配置 `mpls-l2-circuit v1 flex-vlan-range-group 1 stacking-vlan 200`。
- stacking VLAN 为 200。

## 4. 测试步骤与预期结果

1. DUTA/DUTB LDP 邻居 `OPERATIONAL`。
2. DUTB `show mpls vc-table` 匹配 Active。
3. DUTA/DUTB `show running-config interface <PortD>` 包含 `mpls-l2-circuit v1 flex-vlan-range-group 1 stacking-vlan 200`。
4. 分别以 VLAN 10、20、30 从 StreamPort.A 发送 10 个报文，StreamPort.B 均收到 10 个同 VLAN 报文。
5. 以 VLAN 20 从 StreamPort.B 发送 10 个报文，StreamPort.A 收到 10 个 VLAN 20 报文。
6. StreamPort.A 发送范围外 VLAN 40 报文 10 个，StreamPort.B 收到 0 个。
7. 清理后无 AC、VPWS、LDP、RIP、loopback、raw vlan group 残留。

## 5. 清理与恢复

```text
configure terminal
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

## 6. 备注

- 入口方向由范围 AC 压入 stacking VLAN 200，出口方向由对端 AC 弹出 stacking VLAN 200。
- 范围 AC 必须在 trunk 模式下配置。
- 范围外 VLAN 40 不匹配 AC，不应被 VPWS 转发。
