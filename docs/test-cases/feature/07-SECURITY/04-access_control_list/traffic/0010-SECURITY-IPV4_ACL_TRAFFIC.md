# ACL 规则按序号匹配，deny 后继续命中 permit 的流量转发

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：ACL 规则按序号匹配，deny 后继续命中 permit 的流量转发
- 所属特性 / 分组：`07-SECURITY` / `04-access_control_list/traffic`
- 级别：P1
- 类型：流量

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default` |
| 软件版本 | 接受本用例命令 |
| License | 无 |
| 端口数量 | 用例拓扑中的逻辑端口可用 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
 *
 *                          +--------+
 *  StreamPort.A <=> PortA--|  DUTA  |--PortB <=> StreamPort.B
 *                          +--------+
```

 *
 *                          +--------+
 *  StreamPort.A <=> PortA--|  DUTA  |--PortB <=> StreamPort.B
 *                          +--------+
单设备流量用例：StreamPort.A 发流，StreamPort.B 抓包计数；无需额外设备。

## 3. 预置条件

### 3.1 初始状态

- 初始状态：接口和业务配置处于默认状态

## 4. 测试步骤与预期结果

### 4.1 配置

1. 正向 baseline：不配置 ACL，先发送 UDP 目的端口 2000 的报文，确认基线路径可转发。
2. 下发按序号匹配的 ACL：

DUTA：

```text
configure terminal
ip access-list acl_order
10 deny udp any any dst-port eq 2000
20 permit any any any
exit
interface PortA
access-group input acl_order
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 配置 | 下发配置 | 按 4.1 执行 | 命令均被接受 |
| 观测 | 观测与判定 | 按 4.4 执行 | 见 4.4 判据 |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 功能面 | 按用例步骤 | 正向 baseline：ACL 生效前，UDP 目的端口 2000 的 10 个报文必须全部从 StreamPort.B 捕获到（`expected_count: 10`） |
| 功能面 | 按用例步骤 | ACL 生效后：同一 UDP 2000 报文捕获数必须为 0；UDP 目的端口 3000 的报文继续命中 `permit any any any`，捕获数必须为 10 |
| 功能面 | 按用例步骤 | 若正向 baseline 不是 10，则判定失败，不能把“未抓到包”当作 ACL 丢弃 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

判定规则：

- 配置命令被接受，无 `% Invalid input`、`% Incomplete command` 等错误。
- 正向 baseline 10/10，deny 后 0/0，permit 流量保持 10/10。

补充说明：

- 本用例为自有功能点体系中的场景，不绑定外部清单编号。

## 5. 清理

DUTA：

```text
configure terminal
interface PortA
no access-group input
exit
no ip access-list acl_order
end
```

## 6. 执行与结果记录

- 结论：`Pass`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 功能面 | 见 4.4 判据 | 符合预期 | `Pass` | /tmp/opencode/test-runs/acl-ipv4-0010.log |
| 功能面 | 见 4.4 判据 | 符合预期 | `Pass` | /tmp/opencode/test-runs/acl-ipv4-0010.log |
| 功能面 | 见 4.4 判据 | 符合预期 | `Pass` | /tmp/opencode/test-runs/acl-ipv4-0010.log |
| 恢复 / 资源面 | 见 4.4 判据 | 符合预期 | `Pass` | /tmp/opencode/test-runs/acl-ipv4-0010.log |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0010` | `Pass` | 配置、观测与清理均符合预期 | /tmp/opencode/test-runs/acl-ipv4-0010.log |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
