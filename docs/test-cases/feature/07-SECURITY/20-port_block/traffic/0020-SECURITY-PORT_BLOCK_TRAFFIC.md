# port-block broadcast 在出端口阻塞广播报文

> 依据 `../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0020 | port-block broadcast 在出端口阻塞广播报文 | `0020-SECURITY-PORT_BLOCK_TRAFFIC.test.ts` | P1 / 功能 | 通过 |

## 1. 基本信息

- 用例编号：`0020`
- 用例标题：port-block broadcast 在出端口阻塞广播报文
- 所属特性 / 分组：`07-SECURITY` / `20-port_block/traffic`
- 级别 / 类型：P1 / 功能
- 关联功能点：port-block 出端口广播阻塞
- 关联脚本：`0020-SECURITY-PORT_BLOCK_TRAFFIC.test.ts`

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

```text
 *
 *                          +--------+
 *  StreamPort.A <=> PortA--|  DUTA  |--PortB <=> StreamPort.B
 *                          +--------+
```

单设备流量用例：StreamPort.A 发送广播报文，StreamPort.B 抓包计数。

## 3. 预置条件

- 设备可登录并进入全局配置模式。
- 相关接口、VLAN、协议进程、ACL 处于默认状态。
- 不保存配置，仅修改运行配置。

## 4. 测试步骤与预期结果

### 4.1 配置 / 操作

1. 正向 baseline：port-block 未配置前，从 StreamPort.A 发送 10 个广播报文，确认可正常转发。
2. 在出端口 PortB 配置广播阻塞：

DUTA：

```text
configure terminal
interface ${Port.B}
port-block broadcast
end
```

### 4.2 观测与预期

- 正向 baseline：port-block 生效前，StreamPort.B 必须捕获全部 10 个广播报文（`expected_count: 10`）。
- port-block 生效后：同一广播报文再次发送 10 个，StreamPort.B 捕获数必须为 0。
- 若正向 baseline 不是 10，则判定失败，不能把“未抓到包”当作 port-block 丢弃。

### 4.3 判定标准

- 配置命令被接受，无 `% Invalid input`、`% Incomplete command` 等错误。
- 正向 baseline 10/10，port-block 生效后为 0/0。
- 清理完成后 PortB 的 port-block 配置无残留。

## 5. 清理与恢复

DUTA：

```text
configure terminal
interface ${Port.B}
no port-block broadcast
end
```

## 6. 备注

- 本用例为自有功能点体系中的场景，不绑定外部清单编号。

## 7. 执行结果

| 项 | 内容 |
| --- | --- |
| 执行时间 / 执行人 | 2026-12-11 |
| 结论 | `Pass` |
| 实际观测 | port-block 生效前捕获 10/10；配置 PortB 广播阻塞后捕获 0/0。 |
| 证据 | `/tmp/opencode/test-runs/port-block-0020.log` |

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0020` | `Pass` | 正向 10/10，port-block 后 0/0 | `/tmp/opencode/test-runs/port-block-0020.log` |
