# VPLS stacking AC 与 tagged PW 在 AC 先配置和 PW 先配置两种顺序下均可建立

> 依据 `../../../../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0040 | VPLS stacking AC 与 tagged PW 在 AC 先配置和 PW 先配置两种顺序下均可建立 | `0040-MPLS-STACKING_VLAN_AC_FUN.test.ts` | P1 / 功能 | 待执行 |

## 1. 基本信息

- 用例编号：`0040`
- 所属特性 / 分组：`19-MPLS` / `02-mpls_basic/06-mpls_stacking_vlan_ac`
- 执行方式：自动化脚本
- 关联：`test/feature/19-MPLS/02-mpls_basic/06-mpls_stacking_vlan_ac/func/`

## 2. 组网与拓扑

单设备 CLI 用例，使用 `<PortA>` 和 `<PortB>`。

## 3. 预置条件

- 创建 VPLS 实例 `v1`、`v2`。
- PortA、PortB 为二层默认态。

## 4. 测试步骤与预期结果

### 4.1 AC 先配置，PW 后配置

```text
configure terminal
mpls vpls v1 100
interface <PortA>
switchport mode trunk
mpls-vpls v1 vlan 100 stacking-vlan 200
exit
mpls vpls v1 100
vpls-peer 11.11.4.4 tagged
end
```

预期配置成功。

### 4.2 PW 先配置，AC 后配置

```text
configure terminal
mpls vpls v2 101
vpls-peer 11.11.4.4 tagged
exit
interface <PortB>
switchport mode trunk
mpls-vpls v2 vlan 200 stacking-vlan 300
end
```

预期配置成功。

### 4.3 观测

- `show running-config interface <PortA>` 包含 `mpls-vpls v1 vlan 100 stacking-vlan 200`。
- `show running-config interface <PortB>` 包含 `mpls-vpls v2 vlan 200 stacking-vlan 300`。

## 5. 清理与恢复

```text
configure terminal
interface <PortA>
no mpls-vpls v1 vlan 100 stacking-vlan 200
switchport mode access
exit
interface <PortB>
no mpls-vpls v2 vlan 200 stacking-vlan 300
switchport mode access
exit
no mpls vpls v1
no mpls vpls v2
end
```

## 6. 备注

- VPLS stacking AC 只能与 tagged 模式 PW 配合使用。
- 本用例覆盖 AC 与 PW 的两种配置先后顺序。
