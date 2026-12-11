# VPWS stacking VLAN AC 拒绝非法 stacking VLAN，合法 vlan 与 flex-vlan-range-group 可配置

> 依据 `../../../../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0020 | VPWS stacking VLAN AC 拒绝非法 stacking VLAN，合法 vlan 与 flex-vlan-range-group 可配置 | `0020-MPLS-STACKING_VLAN_AC_NEG.test.ts` | P1 / 负向 | 待执行 |

## 1. 基本信息

- 用例编号：`0020`
- 所属特性 / 分组：`19-MPLS` / `02-mpls_basic/06-mpls_stacking_vlan_ac`
- 执行方式：自动化脚本
- 关联：`test/feature/19-MPLS/02-mpls_basic/06-mpls_stacking_vlan_ac/neg/`

## 2. 组网与拓扑

单设备 CLI 用例，使用 `<PortA>`。

## 3. 预置条件

- 创建 VPWS 实例 `v1` 和 `raw vlan group 1`。
- PortA 为 trunk。

## 4. 测试步骤与预期结果

非法 stacking VLAN：

```text
mpls-l2-circuit v1 vlan 100 stacking-vlan 0
mpls-l2-circuit v1 vlan 100 stacking-vlan 4095
mpls-l2-circuit v1 flex-vlan-range-group 1 stacking-vlan 0
mpls-l2-circuit v1 flex-vlan-range-group 1 stacking-vlan 4095
```

预期均为 `% Invalid input` 或等价错误。

合法对照：

```text
mpls-l2-circuit v1 vlan 100 stacking-vlan 200
```

预期配置成功。删除 vlan AC 并保持 trunk 模式后，再配置范围 AC：

```text
switchport mode trunk
mpls-l2-circuit v1 flex-vlan-range-group 1 stacking-vlan 200
```

预期配置成功。

## 5. 清理与恢复

```text
configure terminal
interface <PortA>
no mpls-l2-circuit v1 vlan 100 stacking-vlan 200
no mpls-l2-circuit v1 flex-vlan-range-group 1 stacking-vlan 200
switchport mode access
exit
no raw vlan group 1
no mpls l2-circuit v1
end
```

## 6. 备注

- `stacking-vlan` 有效范围为 1-4094，0 和 4095 应被拒绝。
- 合法命令用于确认设备已支持 VPWS stacking VLAN AC，避免把“命令不支持”误判为“参数被拒绝”。
