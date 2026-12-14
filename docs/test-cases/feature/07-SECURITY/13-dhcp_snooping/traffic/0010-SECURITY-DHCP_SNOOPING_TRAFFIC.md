# 未使能 DHCP Snooping 时 DHCP OFFER 正常从其他端口转发

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：未使能 DHCP Snooping 时 DHCP OFFER 正常从其他端口转发
- 所属特性 / 分组：`07-SECURITY` / `13-dhcp_snooping/traffic`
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
单设备流量用例：StreamPort.A 发送 DHCP OFFER，StreamPort.B 抓包计数。

## 3. 预置条件

### 3.1 初始状态

- 初始状态：接口和业务配置处于默认状态

## 4. 测试步骤与预期结果

### 4.1 配置

- 本用例是“未使能 DHCP Snooping”的转发基线，不修改设备配置。
- 构造 DHCP OFFER：Ethernet 广播、IPv4 广播 `255.255.255.255`、UDP `67 -> 68`，DHCP 负载中 `BOOTREPLY`、option 53 = 2。
- 从 StreamPort.A 以 STEP 模式发送 10 个 OFFER。

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 配置 | 下发配置 | 按 4.1 执行 | 命令均被接受 |
| 观测 | 观测与判定 | 按 4.4 执行 | 见 4.4 判据 |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 功能面 | 按用例步骤 | StreamPort.B 必须捕获到全部 10 个 DHCP OFFER |
| 功能面 | 按用例步骤 | 捕获报文应保持 UDP 67/68 与 DHCP OFFER 负载；捕获数为 0 或不足 10 时判定失败 |
| 功能面 | 按用例步骤 | 本用例不验证 Snooping 丢弃，只建立“未使能时可正常转发”的正向基线 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

判定规则：

- 设备未配置 DHCP Snooping，OFFER 从 PortA 正常转发到 PortB。
- StreamPort.B 捕获数为 10/10。
- 用例不产生设备配置，无残留。

补充说明：

- 本用例为自有功能点体系中的场景，不绑定外部清单编号。

## 5. 清理

本用例不修改设备配置，无需清理命令。若环境异常中断，确认未残留 `ip dhcp snooping` 相关配置即可。

## 6. 执行与结果记录

- 结论：`Pass`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 功能面 | 见 4.4 判据 | 符合预期 | `Pass` | /tmp/opencode/test-runs/dhcp-snooping-0010.log |
| 功能面 | 见 4.4 判据 | 符合预期 | `Pass` | /tmp/opencode/test-runs/dhcp-snooping-0010.log |
| 功能面 | 见 4.4 判据 | 符合预期 | `Pass` | /tmp/opencode/test-runs/dhcp-snooping-0010.log |
| 恢复 / 资源面 | 见 4.4 判据 | 符合预期 | `Pass` | /tmp/opencode/test-runs/dhcp-snooping-0010.log |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0010` | `Pass` | 配置、观测与清理均符合预期 | /tmp/opencode/test-runs/dhcp-snooping-0010.log |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
