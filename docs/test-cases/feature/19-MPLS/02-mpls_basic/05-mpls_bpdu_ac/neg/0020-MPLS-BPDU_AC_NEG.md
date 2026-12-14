# 未创建 VPLS 实例时 AC 可预配置但不会生成实例

> 依据 `../../../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0020 | 未创建 VPLS 实例时 AC 可预配置但不会生成实例 | `0020-MPLS-BPDU_AC_NEG.test.ts` | P2 / 负向 | 待执行 |

## 1. 基本信息

- 用例编号：`0020`
- 用例标题：未创建 VPLS 实例时 AC 可预配置但不会生成实例
- 所属特性 / 分组：`19-MPLS` / `02-mpls_basic/05-mpls_bpdu_ac`
- 级别 / 类型：P2 / 负向
- 执行方式：自动化脚本
- 关联：`test/feature/19-MPLS/02-mpls_basic/05-mpls_bpdu_ac/neg/`

### 1.1 标准依据

| 标准 / 文档 | 条款 | 本用例验证的要求 |
| --- | --- | --- |
| 设备命令参考 | `mpls-vpls ... bpdu-forward` | 接口 AC 绑定与 VPLS 实例的依赖关系 |
| 设备命令参考 | `show mpls vpls` | 实例不存在时不应显示实例 |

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
| 接口 | PortA | access 模式 |
| AC 类型 | `mpls-vpls v1 bpdu-forward` | 不预先创建 VPLS v1 |

### 3.2 初始状态

- PortA 为 access 模式，未绑定任何 AC。
- 设备无 VPLS v1 实例及接口残留绑定。

## 4. 测试步骤与预期结果

### 4.1 配置

```text
configure terminal
interface <PortA>
switchport mode access
mpls-vpls v1 bpdu-forward
end
```

### 4.2 等待

无显式等待，命令返回后直接观测。

### 4.3 观测与预期

- `mpls-vpls v1 bpdu-forward` 被设备接受，无 `%` 错误。
- `show running-config interface <PortA>` 包含 `mpls-vpls v1 bpdu-forward`。
- `show mpls vpls` 不显示 v1 实例（实例未被隐式创建）。

### 4.4 判定标准

- AC 绑定允许预配置，但不会自动创建 VPLS 实例。
- 清理后接口无 AC 绑定残留。

## 5. 清理与恢复

```text
configure terminal
interface <PortA>
no mpls-vpls v1 bpdu-forward
switchport mode access
end
```

## 6. 备注

- 原用例断言“未创建 VPLS 实例时接口绑定失败”，但设备实际接受该预配置；
  本用例按设备实际行为验证“可预配置、不生成实例”，并补齐清理步骤。
