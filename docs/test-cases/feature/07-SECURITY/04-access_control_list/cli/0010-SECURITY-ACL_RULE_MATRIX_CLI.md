# ACL CLI 满参数 rule 字段矩阵

> 本文依据 `docs/spec/test-case-template.md` 编写；文档中的子用例与脚本中的 `test.each()` 一一对应。
> 本脚本用 `test.each` 覆盖 IPv4/IPv4 basic/MAC/MAC basic/MPLS/MPLS extend/ARP/control-plane/UDF 共 9 类 ACL 的满参数 rule 组合。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0010.1 | IPv4 ACL（普通）满参数 rule 组合 | `0010-SECURITY-ACL_RULE_MATRIX_CLI.test.ts` | P1 / CLI | |
| 0010.2 | IPv4 ACL basic 满参数 rule 组合 | `0010-SECURITY-ACL_RULE_MATRIX_CLI.test.ts` | P1 / CLI | |
| 0010.3 | MAC ACL 满参数 rule 组合 | `0010-SECURITY-ACL_RULE_MATRIX_CLI.test.ts` | P1 / CLI | |
| 0010.4 | MAC ACL basic 满参数 rule 组合 | `0010-SECURITY-ACL_RULE_MATRIX_CLI.test.ts` | P1 / CLI | |
| 0010.5 | MPLS ACL 满参数 rule 组合 | `0010-SECURITY-ACL_RULE_MATRIX_CLI.test.ts` | P1 / CLI | |
| 0010.6 | MPLS ACL extend 满参数 rule 组合 | `0010-SECURITY-ACL_RULE_MATRIX_CLI.test.ts` | P1 / CLI | |
| 0010.7 | ARP ACL 满参数 rule 组合 | `0010-SECURITY-ACL_RULE_MATRIX_CLI.test.ts` | P1 / CLI | |
| 0010.8 | control-plane ACL 满参数 exception 组合 | `0010-SECURITY-ACL_RULE_MATRIX_CLI.test.ts` | P1 / CLI | |
| 0010.9 | user-define（UDF）ACL 满参数 rule 组合 | `0010-SECURITY-ACL_RULE_MATRIX_CLI.test.ts` | P1 / CLI | |

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：ACL CLI 满参数 rule 字段矩阵
- 所属特性 / 分组：`07-SECURITY` / `04-access_control_list` / `cli`
- 级别 / 类型：P1 / CLI
- 执行方式：自动化脚本
- 关联：`test/feature/07-SECURITY/04-access_control_list/cli/`；设计模板见 [test-case-template.md](../../../../../spec/test-case-template.md)

### 1.1 标准依据

| 标准 / 文档 | 条款 | 本用例验证的要求 |
| --- | --- | --- |
| 设备配置指导 | ACL 章节 | 各类 ACL 满参数 rule 可配置 |
| 设备命令参考 | `show running-config` | ACL rule 的回显字段与顺序正确 |

### 1.2 能力前提

| 项 | 要求 | 说明 |
| --- | --- | --- |
| 设备 profile | `default` | IPv4/MAC/ARP/control-plane/UDF ACL 可用 |
| 设备 profile | `mpls` | MPLS ACL 用例可用 |

## 2. 组网与拓扑

单设备 CLI 用例，无需额外拓扑：

```text
+--------+
|  DUTA  |
+--------+
```

## 3. 预置条件

- 设备可通过 Telnet/SSH 登录并进入全局配置模式。
- 每个 case 独立创建 time-range/ACL，执行后按 case 的 cleanup 清理。
- 每个 case 使用独立 `TestHelper`，避免跨 case 残留。

## 4. 测试步骤与预期结果

对每个 case：

1. 下发该 ACL 类型的满参数配置。
2. `show running-config` 校验期望的 ACL 名称、rule 字段和回显顺序。
3. 执行 cleanup，删除 ACL 和 time-range。
4. 断言 `testHelper.result()` 为 true。

判定标准：配置无 `% Invalid input`，running-config 包含所有期望字段，清理后无残留。

## 5. 清理与恢复

每个 case 的 cleanup 数组包含：

- `no <acl-type> <name>`
- `no time-range TC_TR_MAX`（如该 case 使用 time-range）

## 6. 备注

- 原实现是 0010-0090 九个复制脚本，现合并为 `test.each` + `acl-rule-cases.ts` fixture。
- 本用例只验证 CLI 回显，不验证 ACL 数据面；数据面在 `traffic/` 用例中覆盖。

## 7. 执行结果

| 项 | 内容 |
| --- | --- |
| 执行时间 / 执行人 | |
| 结论 | 待执行 |
| 实际观测 | |
| 证据 | |
