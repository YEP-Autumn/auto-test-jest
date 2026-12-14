# VLAN MAC 数量达到上限后丢弃后续报文

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：VLAN MAC 数量达到上限后丢弃后续报文
- 所属特性 / 分组：`07-SECURITY` / `02-vlan_security/traffic`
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

```text
configure terminal
vlan database
vlan 2
vlan 2 mac-limit maximum 1
vlan 2 mac-limit action discard
exit
interface PortA
switchport mode access
switchport access vlan 2
exit
interface PortB
switchport mode access
switchport access vlan 2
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
| 功能面 | 按用例步骤 | 首个 MAC `0011.2233.4401` 发送 5 个报文：`StreamPort.B` 至少捕获 1 个，证明基线路径可转发；随后 `show mac address-table address 0011.2233.4401` 必须看到该 MAC 已学习 |
| 功能面 | 按用例步骤 | 第二个 MAC `0011.2233.4402` 发送 10 个报文：VLAN MAC 上限为 1 且动作为 discard，`StreamPort.B` 捕获数必须为 0 |
| 功能面 | 按用例步骤 | 不能把“首个 MAC 未抓到任何报文”当作基线；baseline 为 0 时判定失败 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

判定规则：

- 配置命令被接受，无 `% Invalid input`、`% Incomplete command` 等错误。
- 首个 MAC 已学习且至少转发 1 个报文；第二个 MAC 捕获数为 0。

补充说明：

- 本用例为自有功能点体系中的场景，不绑定外部清单编号。

## 5. 清理

DUTA：

```text
configure terminal
vlan database
no vlan 2 mac-limit action
no vlan 2 mac-limit maximum
no vlan 2
exit
interface PortA
no switchport access vlan
switchport mode access
exit
interface PortB
no switchport access vlan
switchport mode access
end
```

## 6. 执行与结果记录

- 结论：`Pass`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 功能面 | 见 4.4 判据 | 符合预期 | `Pass` | /tmp/opencode/test-runs/vlan-security-0010b.log |
| 功能面 | 见 4.4 判据 | 符合预期 | `Pass` | /tmp/opencode/test-runs/vlan-security-0010b.log |
| 功能面 | 见 4.4 判据 | 符合预期 | `Pass` | /tmp/opencode/test-runs/vlan-security-0010b.log |
| 恢复 / 资源面 | 见 4.4 判据 | 符合预期 | `Pass` | /tmp/opencode/test-runs/vlan-security-0010b.log |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0010` | `Pass` | 配置、观测与清理均符合预期 | /tmp/opencode/test-runs/vlan-security-0010b.log |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
