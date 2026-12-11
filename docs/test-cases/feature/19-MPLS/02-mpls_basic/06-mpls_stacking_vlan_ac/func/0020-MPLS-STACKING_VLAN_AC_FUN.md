# 配置 VPWS stacking VLAN AC 后 VC 表项为 Active 且 AC 配置正确

> 依据 `../../../../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0020 | 配置 VPWS stacking VLAN AC 后 VC 表项为 Active 且 AC 配置正确 | `0020-MPLS-STACKING_VLAN_AC_FUN.test.ts` | P1 / 功能 | 待执行 |

## 1. 基本信息

- 用例编号：`0020`
- 所属特性 / 分组：`19-MPLS` / `02-mpls_basic/06-mpls_stacking_vlan_ac`
- 执行方式：自动化脚本
- 关联：`test/feature/19-MPLS/02-mpls_basic/06-mpls_stacking_vlan_ac/func/`

## 2. 组网与拓扑

```text
                         +--------+                   +--------+
                         |        |--PortA <=> PortA--|        |
 StreamPort.A <=> PortD--|  DUTA  |                   |  DUTB  |--PortD <=> StreamPort.B
                         |        |--PortC <=> PortC--|        |
                         +--------+                   +--------+
```

## 3. 预置条件

- DUTA/DUTB PortA 为三层 MPLS/LDP 接口。
- PortD 为 trunk，配置 `mpls-l2-circuit v1 vlan 100 stacking-vlan 200`。
- VPWS v1 / VC ID 200 建组。

## 4. 测试步骤与预期结果

1. DUTA/DUTB LDP 邻居 `OPERATIONAL`。
2. DUTB `show mpls vc-table` 匹配 `200.*?192.168.10.10.*?Active`。
3. DUTA/DUTB `show running-config interface <PortD>` 包含 `mpls-l2-circuit v1 vlan 100 stacking-vlan 200`。
4. 清理后无 AC、VPWS、LDP、RIP、loopback 残留。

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
