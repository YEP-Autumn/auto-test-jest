# VPLS stacking AC 先配置时，后续创建 raw 模式 PW 应被拒绝

> 依据 `../../../../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0060 | VPLS stacking AC 先配置时，后续创建 raw 模式 PW 应被拒绝 | `0060-MPLS-STACKING_VLAN_AC_NEG.test.ts` | P1 / 负向 | 待执行 |

## 1. 基本信息

- 用例编号：`0060`
- 所属特性 / 分组：`19-MPLS` / `02-mpls_basic/06-mpls_stacking_vlan_ac`
- 执行方式：自动化脚本
- 关联：`test/feature/19-MPLS/02-mpls_basic/06-mpls_stacking_vlan_ac/neg/`

## 2. 组网与拓扑

单设备 CLI 用例，使用 `<PortA>`。

## 3. 预置条件

- 创建 VPLS 实例 `v1`。
- PortA 为 trunk，先配置 stacking AC：`mpls-vpls v1 vlan 100 stacking-vlan 200`。

## 4. 测试步骤与预期结果

```text
mpls vpls v1 100
vpls-peer 11.11.4.4 raw
```

预期失败，并提示 stacking VLAN AC 需要 tagged PW。

## 5. 清理与恢复

```text
configure terminal
interface <PortA>
no mpls-vpls v1 vlan 100 stacking-vlan 200
switchport mode access
exit
no mpls vpls v1
end
```

## 6. 备注

- 需求要求 VPLS stacking AC 只能与 tagged 模式 PW 配合使用。
- 当前镜像实测 `vpls-peer ... raw` 会被接受，且 raw 模式流量可转发；本用例保留负向预期，用于暴露 VPLS 未执行 tagged 限制的问题。
