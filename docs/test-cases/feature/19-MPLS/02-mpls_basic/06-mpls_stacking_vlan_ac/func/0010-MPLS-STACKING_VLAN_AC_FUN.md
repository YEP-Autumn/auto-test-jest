# 配置 VPLS stacking VLAN AC 后 VPLS 状态为 Up 且 AC 配置正确

> 依据 `../../../../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0010 | 配置 VPLS stacking VLAN AC 后 VPLS 状态为 Up 且 AC 配置正确 | `0010-MPLS-STACKING_VLAN_AC_FUN.test.ts` | P1 / 功能 | 待执行 |

## 1. 基本信息

- 用例编号：`0010`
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
- PortD 为 trunk，配置 `mpls-vpls v1 vlan 100 stacking-vlan 300`。
- VPLS v1 与 tagged VC 建组。

## 4. 测试步骤与预期结果

1. DUTA/DUTB 建立 LDP 邻居。
2. DUTA/DUTB `show ldp vpls` 匹配 `Up`。
3. DUTA/DUTB `show running-config interface <PortD>` 包含 stacking VLAN AC。
4. 清理后无 AC、VPLS、LDP、RIP、loopback 残留。

## 5. 清理与恢复

```text
configure terminal
interface <PortA>
switchport
disable-ldp
exit
interface <PortD>
no mpls-vpls v1 vlan 100 stacking-vlan 300
switchport mode access
exit
no interface loopback 0
no mpls vpls v1
no router rip
no router ldp
end
```
