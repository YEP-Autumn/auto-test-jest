# stacking VLAN AC 支持单 VLAN 与 flex-vlan-range-group 两种配置并在运行配置中回显

> 依据 `../../../../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0010 | stacking VLAN AC 支持单 VLAN 与 flex-vlan-range-group 两种配置并在运行配置中回显 | `0010-MPLS-STACKING_VLAN_AC_CLI.test.ts` | P1 / CLI | 待执行 |

## 1. 基本信息

- 用例编号：`0010`
- 所属特性 / 分组：`19-MPLS` / `02-mpls_basic/06-mpls_stacking_vlan_ac`
- 执行方式：自动化脚本
- 关联：`test/feature/19-MPLS/02-mpls_basic/06-mpls_stacking_vlan_ac/cli/`

## 2. 组网与拓扑

单设备 CLI 用例，无需额外拓扑，使用 `<PortA>` 和 `<PortB>`。

## 3. 预置条件

- PortA、PortB 为二层默认态。
- 设备无 VPLS v1、raw vlan group 1、stacking VLAN AC 残留。

## 4. 测试步骤与预期结果

```text
configure terminal
mpls vpls v1 100
raw vlan group 1 flex-vlan 10-30
interface <PortA>
switchport mode trunk
mpls-vpls v1 vlan 100 stacking-vlan 300
exit
interface <PortB>
switchport mode trunk
mpls-vpls v1 flex-vlan-range-group 1 stacking-vlan 200
end
```

预期：

- `show running-config interface <PortA>` 包含 `mpls-vpls v1 vlan 100 stacking-vlan 300`。
- `show running-config interface <PortB>` 包含 `mpls-vpls v1 flex-vlan-range-group 1 stacking-vlan 200`。
- 配置和清理命令均被设备接受。

## 5. 清理与恢复

```text
configure terminal
interface <PortA>
no mpls-vpls v1 vlan 100 stacking-vlan 300
switchport mode access
exit
interface <PortB>
no mpls-vpls v1 flex-vlan-range-group 1 stacking-vlan 200
switchport mode access
exit
no raw vlan group 1
no mpls vpls v1
end
```
