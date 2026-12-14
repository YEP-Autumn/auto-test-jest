# DHCP Snooping 在非信任端口丢弃 DHCP OFFER

## 1. 基本信息

- 用例编号：`0020`
- 用例标题：DHCP Snooping 在非信任端口丢弃 DHCP OFFER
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

1. 建立 VLAN 2 与基线端口，并开启 DHCP 服务：

DUTA：

```text
configure terminal
vlan database
vlan 2
exit
interface PortA
switchport mode access
switchport access vlan 2
exit
interface PortB
switchport mode access
switchport access vlan 2
exit
service dhcp enable
end
```

2. 正向 baseline：DHCP Snooping 生效前，发送 10 个 DHCP OFFER，确认可转发。
3. 再使能 DHCP Snooping：

```text
configure terminal
dhcp snooping verify mac-address
dhcp snooping
dhcp snooping vlan 2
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
| 功能面 | 按用例步骤 | 正向 baseline：Snooping 生效前，StreamPort.B 必须捕获全部 10 个 DHCP OFFER（`expected_count: 10`） |
| 功能面 | 按用例步骤 | Snooping 生效后：同一 DHCP OFFER 再次发送 10 个，非信任端口入方向必须丢弃，StreamPort.B 捕获数为 0 |
| 功能面 | 按用例步骤 | 若正向 baseline 不是 10，则判定失败，不能把“未抓到包”当作 Snooping 丢弃 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

判定规则：

- 配置命令被接受，无 `% Invalid input`、`% Incomplete command` 等错误。
- 正向 baseline 10/10，Snooping 生效后为 0/0。

补充说明：

- 本用例为自有功能点体系中的场景，不绑定外部清单编号。

## 5. 清理

DUTA：

```text
configure terminal
no dhcp snooping vlan 2
no dhcp snooping
no dhcp snooping verify mac-address
service dhcp disable
interface PortA
no switchport access vlan
switchport mode access
exit
interface PortB
no switchport access vlan
switchport mode access
exit
vlan database
no vlan 2
exit
end
```

## 6. 执行与结果记录

- 结论：`Pass`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 功能面 | 见 4.4 判据 | 符合预期 | `Pass` | /tmp/opencode/test-runs/dhcp-snooping-0020b.log |
| 功能面 | 见 4.4 判据 | 符合预期 | `Pass` | /tmp/opencode/test-runs/dhcp-snooping-0020b.log |
| 功能面 | 见 4.4 判据 | 符合预期 | `Pass` | /tmp/opencode/test-runs/dhcp-snooping-0020b.log |
| 恢复 / 资源面 | 见 4.4 判据 | 符合预期 | `Pass` | /tmp/opencode/test-runs/dhcp-snooping-0020b.log |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0020` | `Pass` | 配置、观测与清理均符合预期 | /tmp/opencode/test-runs/dhcp-snooping-0020b.log |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
