# VPWS raw 模式 PW 先配置时，stacking AC 被拒绝而切换 tagged 后可配置

> 依据 `../../../../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0050 | VPWS raw 模式 PW 先配置时，stacking AC 被拒绝而切换 tagged 后可配置 | `0050-MPLS-STACKING_VLAN_AC_NEG.test.ts` | P1 / 负向 | 待执行 |

## 1. 基本信息

- 用例编号：`0050`
- 所属特性 / 分组：`19-MPLS` / `02-mpls_basic/06-mpls_stacking_vlan_ac`
- 执行方式：自动化脚本
- 关联：`test/feature/19-MPLS/02-mpls_basic/06-mpls_stacking_vlan_ac/neg/`

## 2. 组网与拓扑

单设备 CLI 用例，使用 `<PortA>`。

## 3. 预置条件

- 先创建 raw 模式 VPWS PW：`mpls l2-circuit v1 200 192.168.11.10 raw`。
- PortA 为 trunk。

## 4. 测试步骤与预期结果

```text
interface <PortA>
mpls-l2-circuit v1 vlan 100 stacking-vlan 200
```

预期失败，并提示需要 tagged PW。

切换为 tagged 模式后再配置：

```text
no mpls l2-circuit v1
mpls l2-circuit v1 200 192.168.11.10 tagged
interface <PortA>
mpls-l2-circuit v1 vlan 100 stacking-vlan 200
```

预期配置成功。

## 5. 清理与恢复

```text
configure terminal
interface <PortA>
no mpls-l2-circuit v1 vlan 100 stacking-vlan 200
switchport mode access
exit
no mpls l2-circuit v1
end
```

## 6. 备注

- PW 先配置时，AC 配置阶段会校验已有 PW 模式。
- raw 模式 PW 下 stacking AC 不可用，必须使用 tagged 模式。
