# stacking VLAN 0/4095 被拒绝，合法 stacking VLAN 可配置

> 依据 `../../../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0030 | stacking VLAN 0/4095 被拒绝，合法 stacking VLAN 可配置 | `0030-MPLS-STACKING_VLAN_AC_NEG.test.ts` | P1 / 负向 | 待执行 |

## 1. 基本信息

- 用例编号：`0030`
- 用例标题：stacking VLAN 0/4095 被拒绝，合法 stacking VLAN 可配置
- 所属特性 / 分组：`19-MPLS` / `02-mpls_basic/06-mpls_stacking_vlan_ac`
- 级别 / 类型：P1 / 负向
- 执行方式：自动化脚本
- 关联：`test/feature/19-MPLS/02-mpls_basic/06-mpls_stacking_vlan_ac/neg/`

### 1.1 标准依据

| 标准 / 文档 | 条款 | 本用例验证的要求 |
| --- | --- | --- |
| IEEE 802.1Q | VLAN ID 有效范围 1-4094 | 0 和 4095 非法 |
| 设备命令参考 | `mpls-vpls ... stacking-vlan` | 参数范围校验 |

### 1.2 能力前提

| 项 | 要求 | 说明 |
| --- | --- | --- |
| 设备 profile | `mpls` | 特性在当前 profile 可用 |
| 端口形态 | DUTA 至少 1 个二层接口 | 脚本使用 PortA |

## 2. 组网与拓扑

单设备 CLI 用例，无需额外拓扑。

## 3. 预置条件

### 3.1 协议基线参数

| 参数 | 取值 | 说明 |
| --- | --- | --- |
| VPLS 实例 | v1 / VC ID 100 | 用于绑定 AC |
| raw vlan group | 1 / flex-vlan 10-30 | 用于 range AC |

### 3.2 初始状态

- PortA 为二层 access 默认态。
- 设备无 VPLS v1、raw vlan group 1、stacking VLAN AC 残留。

## 4. 测试步骤与预期结果

### 4.1 配置

```text
configure terminal
mpls vpls v1 100
raw vlan group 1 flex-vlan 10-30
interface <PortA>
switchport mode trunk
end
```

### 4.2 观测与预期

在 `interface <PortA>` 下执行：

```text
mpls-vpls v1 vlan 100 stacking-vlan 0
mpls-vpls v1 vlan 100 stacking-vlan 4095
mpls-vpls v1 flex-vlan-range-group 1 stacking-vlan 0
mpls-vpls v1 flex-vlan-range-group 1 stacking-vlan 4095
```

预期均为非法输入。

再执行合法命令：

```text
mpls-vpls v1 vlan 100 stacking-vlan 300
```

预期配置成功，不出现 `% Invalid input`。

### 4.3 判定标准

- 0 和 4095 的 stacking VLAN 均被拒绝。
- 合法 stacking VLAN 300 可配置。
- 清理后无 VPLS、raw vlan group、AC 残留。

## 5. 清理与恢复

```text
configure terminal
interface <PortA>
no mpls-vpls v1 vlan 100 stacking-vlan 300
switchport mode access
exit
no raw vlan group 1
no mpls vpls v1
end
```

## 6. 备注

- 0 和 4095 是 VLAN ID 的非法边界值。
- 合法命令用于确认设备支持 stacking-vlan 参数，避免把“命令不支持”误判为“参数被拒绝”。
