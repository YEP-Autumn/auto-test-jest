# VPWS stacking VLAN AC 支持 vlan 与 flex-vlan-range-group 配置并在运行配置中回显

> 依据 `../../../../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0020 | VPWS stacking VLAN AC 支持 vlan 与 flex-vlan-range-group 配置并在运行配置中回显 | `0020-MPLS-STACKING_VLAN_AC_CLI.test.ts` | P1 / CLI | 待执行 |

## 1. 基本信息

- 用例编号：`0020`
- 所属特性 / 分组：`19-MPLS` / `02-mpls_basic/06-mpls_stacking_vlan_ac`
- 执行方式：自动化脚本
- 关联：`test/feature/19-MPLS/02-mpls_basic/06-mpls_stacking_vlan_ac/cli/`

## 2. 组网与拓扑

单设备 CLI 用例，使用 `<PortA>`。

## 3. 预置条件

- 创建 VPWS 实例 `v1` 和 `raw vlan group 1`。
- PortA 为二层 trunk。

## 4. 测试步骤与预期结果

### 4.1 vlan stacking AC

```text
configure terminal
mpls l2-circuit v1 200 192.168.11.10 tagged
raw vlan group 1 flex-vlan 10-30
interface <PortA>
switchport mode trunk
mpls-l2-circuit v1 vlan 100 stacking-vlan 200
end
```

预期：

- `show running-config interface <PortA>` 包含 `mpls-l2-circuit v1 vlan 100 stacking-vlan 200`。

### 4.2 flex-vlan-range-group stacking AC

先删除上一步的 vlan AC，保持 trunk 模式，再配置范围 AC：

```text
configure terminal
interface <PortA>
no mpls-l2-circuit v1 vlan 100 stacking-vlan 200
switchport mode trunk
mpls-l2-circuit v1 flex-vlan-range-group 1 stacking-vlan 200
end
```

预期：

- `show running-config interface <PortA>` 包含 `mpls-l2-circuit v1 flex-vlan-range-group 1 stacking-vlan 200`。

## 5. 清理与恢复

```text
configure terminal
interface <PortA>
no mpls-l2-circuit v1 flex-vlan-range-group 1 stacking-vlan 200
switchport mode access
exit
no raw vlan group 1
no mpls l2-circuit v1
end
```
