# ICMP 泛洪超过阈值后 DDoS 拦截统计增加

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：ICMP 泛洪超过阈值后 DDoS 拦截统计增加
- 所属特性 / 分组：`07-SECURITY` / `18-ddos/traffic`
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
单设备流量用例：StreamPort.A 发送 ICMP 泛洪，统计通过 `show ip-intercept statistics` 计数器增量判定。

## 3. 预置条件

### 3.1 初始状态

- 初始状态：接口和业务配置处于默认状态

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
ip icmp intercept maxcount 100
interface PortA
no switchport
ip address 192.168.10.1/24
end
```

- 等待 PortA 状态为 `UP`（超时 10 秒）。
- 读取发送前 `show ip-intercept statistics` 中的 `Resist ICMP Flood packets number` 作为 baseline。
- 从 StreamPort.A 发送 300 个 ICMP Echo 报文。

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 配置 | 下发配置 | 按 4.1 执行 | 命令均被接受 |
| 观测 | 观测与判定 | 按 4.4 执行 | 见 4.4 判据 |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 功能面 | 按用例步骤 | `show ip-intercept statistics` 的 `Resist ICMP Flood packets number` 必须大于发送前 baseline |
| 功能面 | 按用例步骤 | 采用计数器增量判据（`design:counter-baseline`），不依赖 StreamPort.B 报文捕获 |
| 功能面 | 按用例步骤 | 30 次轮询（每次 200ms）内计数未增加时判定失败 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

判定规则：

- 配置命令被接受，PortA 状态为 UP。
- ICMP 泛洪后 DDoS 拦截计数增加。

补充说明：

- 本用例为自有功能点体系中的场景，不绑定外部清单编号。

## 5. 清理

DUTA：

```text
configure terminal
interface PortA
no ip address
switchport
exit
no ip icmp intercept
end
```

## 6. 执行与结果记录

- 结论：`Pass`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 功能面 | 见 4.4 判据 | 符合预期 | `Pass` | /tmp/opencode/test-runs/ddos-0010.log |
| 功能面 | 见 4.4 判据 | 符合预期 | `Pass` | /tmp/opencode/test-runs/ddos-0010.log |
| 功能面 | 见 4.4 判据 | 符合预期 | `Pass` | /tmp/opencode/test-runs/ddos-0010.log |
| 恢复 / 资源面 | 见 4.4 判据 | 符合预期 | `Pass` | /tmp/opencode/test-runs/ddos-0010.log |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0010` | `Pass` | 配置、观测与清理均符合预期 | /tmp/opencode/test-runs/ddos-0010.log |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
