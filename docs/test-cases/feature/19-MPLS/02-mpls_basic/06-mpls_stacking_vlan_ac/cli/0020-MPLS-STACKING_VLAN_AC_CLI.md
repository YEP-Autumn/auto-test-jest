# VPWS AC 支持 vlan 与 vlan bundling 配置并在运行配置中回显

> 依据 `../../../../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0020 | VPWS AC 支持 vlan 与 vlan bundling 配置并在运行配置中回显 | `0020-MPLS-STACKING_VLAN_AC_CLI.test.ts` | P1 / CLI | 待执行 |

## 1. 基本信息

- 用例编号：`0020`
- 所属特性 / 分组：`19-MPLS` / `02-mpls_basic/06-mpls_stacking_vlan_ac`
- 执行方式：自动化脚本
- 关联：`test/feature/19-MPLS/02-mpls_basic/06-mpls_stacking_vlan_ac/cli/`

## 2. 组网与拓扑

单设备 CLI 用例，使用 `<PortA>` 和 `<PortB>`。

## 3. 预置条件

- 创建 VPWS 实例 t1/t2。
- PortA、PortB 为二层默认态。

## 4. 测试步骤与预期结果

```text
configure terminal
mpls l2-circuit t1 200 192.168.11.10 raw
mpls l2-circuit t2 201 192.168.11.10 raw
interface <PortA>
switchport mode trunk
mpls-l2-circuit t1 vlan 100
exit
interface <PortB>
switchport mode trunk
mpls-l2-circuit t2 vlan 200 bundling
end
```

预期：

- PortA 运行配置包含 `mpls-l2-circuit t1 vlan 100`。
- PortB 运行配置包含 `mpls-l2-circuit t2 vlan 200 bundling`。
- 配置和清理命令均被设备接受。

## 5. 清理与恢复

```text
configure terminal
interface <PortA>
no mpls-l2-circuit t1 vlan 100
switchport mode access
exit
interface <PortB>
no mpls-l2-circuit t2 vlan 200
switchport mode access
exit
no mpls l2-circuit t1
no mpls l2-circuit t2
end
```
