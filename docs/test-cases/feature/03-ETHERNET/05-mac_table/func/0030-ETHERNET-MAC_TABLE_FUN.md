# clear mac address-table dynamic 清空动态表项与计数

> 依据 `../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0060 | 清空动态 MAC 表项与计数 | `0030-ETHERNET-MAC_TABLE_FUN.test.ts` | P1 / 功能 | 通过 |

## 1. 基本信息

- 用例编号：`0060`
- 用例标题：`clear mac address-table dynamic` 清空动态表项与计数
- 所属特性 / 分组：`03-ETHERNET` / `05-mac_table`
- 级别 / 类型：P1 / 功能
- 关联功能点：`F-ETH-MAC-02`（动态 MAC 表项清理与计数）
- 关联脚本：`0030-ETHERNET-MAC_TABLE_FUN.test.ts`

### 1.1 标准依据

| 标准 / 文档 | 条款 | 本用例验证的要求 |
| --- | --- | --- |
| 设备命令参考 | `clear mac address-table dynamic` | 清空动态表项 |
| 设备命令参考 | `show mac address-table count` | 动态/静态/总计数准确 |

### 1.2 能力前提

| 项 | 要求 | 说明 |
| --- | --- | --- |
| 设备 profile | `default` | 支持 MAC 表管理 |

## 2. 组网与拓扑

单设备 CLI 用例。

## 3. 预置条件

- 设备可登录。
- 允许清空动态 MAC 表（会短暂影响学习表，测试环境可接受）。

## 4. 测试步骤与预期结果

### 4.1 配置与操作

```text
configure terminal
mac-address-table aging-time 100
end
clear mac address-table dynamic
```

### 4.2 观测与预期

```text
show mac address-table count
```

预期：

```text
Dynamic Address Count  :    0
Static  Address Count  :    0
Total Mac Addresses    :    0
```

### 4.3 判定标准

- 清空命令成功执行。
- 动态表项计数为 0，总计数为 0。
- 删除 aging-time 后恢复默认。

## 5. 清理与恢复

```text
configure terminal
no mac-address-table aging-time
end
```

## 6. 备注

- 若环境存在静态表项，需要调整期望值为静态计数。
