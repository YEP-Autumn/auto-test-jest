# mpls l2-circuit 拒绝非法 VC-ID 且不产生残留

> 依据 `../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0010 | mpls l2-circuit 拒绝非法 VC-ID 且不产生残留 | `0010-MPLS-VPLS_NEG.test.ts` | P1 / 反向 | 待执行 |

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：`mpls l2-circuit` 拒绝非法 VC-ID 且不产生残留
- 所属特性 / 分组：`19-MPLS` / `03-vpls`
- 级别 / 类型：P1 / 反向
- 执行方式：自动化脚本
- 关联：`test/feature/19-MPLS/03-vpls/neg/`

### 1.1 标准依据

| 标准 / 文档 | 条款 | 本用例验证的要求 |
| --- | --- | --- |
| 设备命令参考 | `mpls l2-circuit` | VC-ID 取值范围为 `1-4294967295` |

### 1.2 能力前提

| 项 | 要求 | 说明 |
| --- | --- | --- |
| 设备 profile | `mpls` | 当前版本支持 `mpls l2-circuit` |
| 软件版本 | 支持 VC-ID 范围校验 | 非法值应被拒绝 |

## 2. 组网与拓扑

单设备配置用例，无需额外拓扑；设备通过管理网或带内口登录。

```text
          +--------+
          |  DUTA  |
          +--------+
```

## 3. 预置条件

### 3.1 协议基线参数

| 参数 | 取值 | 说明 |
| --- | --- | --- |
| 虚电路名称 | `badzero`、`badmax` | 用于验证非法 VC-ID |
| VC-ID | `0`、`4294967296` | 分别低于和高于合法范围 |
| 对端地址 | `1.1.1.1` | 虚电路对端 IPv4 地址 |
| 建立方式 | `manual` | 不通过信令建立 |

### 3.2 初始状态

- 设备上不存在名称为 `badzero`、`badmax` 的 `mpls l2-circuit` 配置。
- 设备可通过 Telnet/SSH 登录，并可进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 触发

DUTA：

```text
configure terminal
mpls l2-circuit badzero 0 1.1.1.1 manual
mpls l2-circuit badmax 4294967296 1.1.1.1 manual
end
```

### 4.2 观测与预期

| 观测命令 / 返回 | 预期 |
| --- | --- |
| 两条配置命令的回显 | 均包含 `% Invalid input` |
| `show mpls l2-circuit` | 不出现 `badzero`、`badmax` 条目 |

### 4.3 判定标准

- 非法 VC-ID 配置被设备拒绝。
- 映射表中没有新增残留条目，脚本 `testHelper.result()` 为 true。
- 清理命令在条目不存在时执行也不会影响判定结果。

## 5. 清理与恢复

DUTA：

```text
configure terminal
no mpls l2-circuit badzero
no mpls l2-circuit badmax
end
```

## 6. 备注

- 本用例不再验证“命令不支持”，而是验证当前版本对 VC-ID 范围的合法性校验。
- 清理使用容错执行，确保即使命令被异常接受也不会留下配置。

## 7. 执行结果

| 项 | 内容 |
| --- | --- |
| 执行时间 / 执行人 | |
| 结论 | `Pass` / `Fail` / `Blocked` |
| 实际观测 | |
| 证据 | |
| 关联缺陷 / 需求 | |

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0010` | | | |
