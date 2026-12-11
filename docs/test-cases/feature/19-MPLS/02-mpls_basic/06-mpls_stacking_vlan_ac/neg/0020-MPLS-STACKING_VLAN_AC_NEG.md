# VPWS AC 不支持 stacking-vlan 参数，普通 vlan AC 可配置

> 依据 `../../../../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0020 | VPWS AC 不支持 stacking-vlan 参数，普通 vlan AC 可配置 | `0020-MPLS-STACKING_VLAN_AC_NEG.test.ts` | P1 / 负向 | 待执行 |

## 1. 基本信息

- 用例编号：`0020`
- 所属特性 / 分组：`19-MPLS` / `02-mpls_basic/06-mpls_stacking_vlan_ac`
- 执行方式：自动化脚本
- 关联：`test/feature/19-MPLS/02-mpls_basic/06-mpls_stacking_vlan_ac/neg/`

## 2. 组网与拓扑

单设备 CLI 用例，使用 `<PortA>`。

## 3. 预置条件

- 创建 VPWS 实例 t1 和 raw vlan group 1。
- PortA 为 trunk。

## 4. 测试步骤与预期结果

```text
mpls-l2-circuit t1 vlan 100 stacking-vlan 300
mpls-l2-circuit t1 flex-vlan-range-group 1 stacking-vlan 200
```

预期均为 `% Invalid input`。

合法对照：

```text
mpls-l2-circuit t1 vlan 100
```

预期配置成功。

## 5. 清理与恢复

```text
configure terminal
interface <PortA>
no mpls-l2-circuit t1 vlan 100
switchport mode access
exit
no raw vlan group 1
no mpls l2-circuit t1
end
```

## 6. 备注

- 当前设备版本 VPWS 的 `mpls-l2-circuit` 不支持 `stacking-vlan` 参数；该用例用于固化能力边界。
- stacking VLAN AC 正向功能由 VPLS 用例覆盖。
