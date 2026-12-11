# VPWS stacking AC 先配置时，后续创建 raw 模式 PW 被拒绝而 tagged 模式可创建

> 依据 `../../../../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0040 | VPWS stacking AC 先配置时，后续创建 raw 模式 PW 被拒绝而 tagged 模式可创建 | `0040-MPLS-STACKING_VLAN_AC_NEG.test.ts` | P1 / 负向 | 待执行 |

## 1. 基本信息

- 用例编号：`0040`
- 所属特性 / 分组：`19-MPLS` / `02-mpls_basic/06-mpls_stacking_vlan_ac`
- 执行方式：自动化脚本
- 关联：`test/feature/19-MPLS/02-mpls_basic/06-mpls_stacking_vlan_ac/neg/`

## 2. 组网与拓扑

单设备 CLI 用例，使用 `<PortA>`。

## 3. 预置条件

- PortA 为 trunk。
- 先配置 VPWS stacking AC：`mpls-l2-circuit v1 vlan 100 stacking-vlan 200`。

## 4. 测试步骤与预期结果

```text
mpls l2-circuit v1 200 192.168.11.10 raw
```

预期失败，并提示 stacking VLAN AC 需要 tagged PW。

合法对照：

```text
mpls l2-circuit v1 200 192.168.11.10 tagged
```

预期配置成功。

## 5. 清理与恢复

```text
configure terminal
interface <PortA>
no mpls-l2-circuit v1 vlan 100 stacking-vlan 200
switchport mode access
exit
no mpls-l2-circuit v1
end
```

## 6. 备注

- AC 先配置时，VPWS 实例尚未创建；随后创建 PW 时会根据已绑定的 stacking AC 校验 PW 模式。
