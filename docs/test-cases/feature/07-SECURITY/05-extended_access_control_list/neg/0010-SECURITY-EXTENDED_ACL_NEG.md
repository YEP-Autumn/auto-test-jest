# 接口绑定不存在的扩展 ACL 被拒绝

> 依据 `../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0010 | 接口绑定不存在的扩展 ACL 被拒绝 | `0010-SECURITY-EXTENDED_ACL_NEG.test.ts` | P1 / 功能 | 通过 |

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：接口绑定不存在的扩展 ACL 被拒绝
- 所属特性 / 分组：`07-SECURITY` / `05-extended_access_control_list/neg`
- 级别 / 类型：P1 / 功能
- 关联功能点：`F-SEC-SECURITY_EXTENDED_ACCESS_CONTROL_LIST_CLI-0020`（07-SECURITY/05-extended_access_control_list/cli）
- 关联脚本：`0010-SECURITY-EXTENDED_ACL_NEG.test.ts`

### 1.1 标准依据

| 标准 / 文档 | 条款 | 本用例验证的要求 |
| --- | --- | --- |
| 设备配置指导 | 对应特性章节 | 配置命令可执行、回显符合预期 |
| 设备命令参考 | 对应命令章节 | 参数校验、显示与删除行为正确 |

### 1.2 能力前提

| 项 | 要求 | 说明 |
| --- | --- | --- |
| 设备 profile | `default` | 特性在当前 profile 可用 |
| 端口形态 | 脚本使用的逻辑端口可用 | 端口能力不足时标记 Blocked |
| 软件版本 | 接受本用例命令 | 不支持时标记 Blocked |

## 2. 组网与拓扑

单设备 CLI 用例，无需额外拓扑；设备通过管理网或带内口登录。

## 3. 预置条件

- 设备可登录并进入全局配置模式。
- 相关接口、VLAN、协议进程、ACL 处于默认状态。
- 不保存配置，仅修改运行配置。

## 4. 测试步骤与预期结果

### 4.1 配置 / 操作

```text
configure terminal
interface PortA
access-group input acl_missing_xyz
end
```

### 4.2 观测与预期

命令被设备拒绝，输出包含 `Invalid input` / `Invalid VLAN` / `No access-list` 等错误提示。

### 4.3 判定标准

- 正向用例：命令被接受，查询/显示结果与预期一致。
- 负向用例：非法参数被设备拒绝，且不产生残留配置。
- 用例结束后按第 5 章清理现场。

## 5. 清理与恢复

本用例只下发非法绑定命令，设备拒绝后不产生配置，无需清理。

## 6. 备注

- 本用例为自有功能点体系中的场景，不绑定外部清单编号。

## 7. 执行结果

| 项 | 内容 |
| --- | --- |
| 执行时间 / 执行人 | 2026-12-12 |
| 结论 | `Pass` |
| 实际观测 | `access-group input acl_missing_xyz` 返回 `% No access-list: acl_missing_xyz`。 |
| 证据 | `/tmp/opencode/test-runs/ext-acl-neg-0010.log` |

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0010` | `Pass` | 不存在的扩展 ACL 绑定被拒绝 | `/tmp/opencode/test-runs/ext-acl-neg-0010.log` |
