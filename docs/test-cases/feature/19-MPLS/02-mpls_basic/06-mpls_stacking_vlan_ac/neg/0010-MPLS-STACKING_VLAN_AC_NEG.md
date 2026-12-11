# stacking VLAN AC 与其他类型 AC 在同一接口互斥

> 依据 `../../../../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0010 | stacking VLAN AC 与其他类型 AC 在同一接口互斥 | `0010-MPLS-STACKING_VLAN_AC_NEG.test.ts` | P1 / 负向 | 待执行 |

## 1. 基本信息

- 用例编号：`0010`
- 所属特性 / 分组：`19-MPLS` / `02-mpls_basic/06-mpls_stacking_vlan_ac`
- 执行方式：自动化脚本
- 关联：`test/feature/19-MPLS/02-mpls_basic/06-mpls_stacking_vlan_ac/neg/`

## 2. 组网与拓扑

单设备 CLI 用例，使用 `<PortA>`。

## 3. 预置条件

- 创建 VPLS v1/v2、VPWS t1。
- `<PortA>` 为 trunk，已配置 stacking VLAN AC：
  ```text
  mpls-vpls v1 vlan 100 stacking-vlan 300
  ```

## 4. 测试步骤与预期结果

在同一接口依次尝试配置：

```text
mpls-vpls v1 ethernet
mpls-vpls v1 vlan 200
mpls-vpls v1 vlan 200 bundling
mpls-l2-circuit t1 vlan 100
```

预期均返回 `%` 错误，不允许与 stacking VLAN AC 共存。

## 5. 清理与恢复

使用 `ExecCustomDutX(..., true)` 兜底清理：

```text
configure terminal
interface <PortA>
no mpls-vpls v1 vlan 100 stacking-vlan 300
no mpls-vpls v1
no mpls-vpls v2
no mpls-l2-circuit t1 vlan 100
no mpls-l2-circuit t1 bpdu-forward
switchport mode access
exit
no mpls vpls v1
no mpls vpls v2
no mpls l2-circuit t1
end
```

## 6. 备注

- 互斥命令使用 `safeExec` 执行，并按输出是否包含行首 `%` 判断失败。
- 兜底清理不关心单条命令失败，避免互斥命令意外成功后产生残留。
