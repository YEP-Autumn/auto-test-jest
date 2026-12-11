# ARP ACL 支持 host IP + MAC 规则查询

> 依据 `../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0140 | ARP ACL 支持 host IP + MAC 规则查询 | `0140-SECURITY-ACCESS_CONTROL_LIST_CLI.test.ts` | P1 / 功能 | 通过 |

## 1. 基本信息

- 用例编号：`0140`
- 用例标题：ARP ACL 支持 host IP + MAC 规则查询
- 所属特性 / 分组：`07-SECURITY` / `04-access_control_list`
- 级别 / 类型：P1 / 功能
- 关联功能点：`F-SEC-ACL-03`（ARP ACL 规则匹配）
- 关联脚本：`0140-SECURITY-ACCESS_CONTROL_LIST_CLI.test.ts`

### 1.1 标准依据

| 标准 / 文档 | 条款 | 本用例验证的要求 |
| --- | --- | --- |
| 设备命令参考 | ARP ACL 命令 | `arp access-list` 规则可配置、可按名称查询 |
| 设备配置指导 | 07-SECURITY ACL 章节 | ARP ACL 基于源 IP/MAC 的规则存储与显示 |

### 1.2 能力前提

| 项 | 要求 | 说明 |
| --- | --- | --- |
| 设备 profile | `default` | 支持 ARP ACL |
| 软件版本 | 接受 `arp access-list` | 不支持时标记 Blocked |

## 2. 组网与拓扑

单设备 CLI 用例，无需额外拓扑。

## 3. 预置条件

- 设备可登录并进入全局配置模式。
- 不存在同名 `aa1` ARP ACL（若存在，脚本清理阶段会删除）。
- 不保存配置，仅修改运行配置。

## 4. 测试步骤与预期结果

### 4.1 配置

```text
configure terminal
arp access-list aa1
permit ip host 1.1.1.1 mac any
permit ip host 1.1.1.2 mac any
exit
end
```

### 4.2 观测与预期

执行：

```text
show access-list arp aa1
```

预期包含：

```text
arp access-list aa1
permit ip host 1.1.1.1 mac any
permit ip host 1.1.1.2 mac any
```

### 4.3 判定标准

- 两条 host IP 规则均成功写入。
- 查询输出按序显示两条规则。
- 删除后运行配置不再包含 `aa1`。

## 5. 清理与恢复

```text
configure terminal
no arp access-list aa1
end
```

## 6. 备注

- 当前设备 `deny ip host ... mac MAC` 语法需要额外参数，本用例使用两条 permit host 规则验证规则存储与查询。
- 不执行保存配置命令。
