# ARP Inspection 接口默认状态为 untrusted

## 1. 基本信息

- 用例编号：`0020`
- 用例标题：ARP Inspection 接口默认状态为 untrusted
- 所属特性 / 分组：`07-SECURITY` / `12-arp_inspection/func`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default` |
| 软件版本 | 接受本用例命令 |
| License | 无 |
| 端口数量 | 用例拓扑中的逻辑端口可用 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

单设备 CLI 用例，无需额外拓扑；设备通过管理网或带内口登录。

## 3. 预置条件

### 3.1 初始状态

- 初始状态：相关接口、VLAN、协议进程、ACL、QoS 对象处于默认状态；设备可通过 Telnet/SSH 登录，并可进入全局配置模式

## 4. 测试步骤与预期结果

### 4.1 配置

本用例为查询/探测型用例，无配置命令。

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 观测 | 观测与判定 | 按 4.4 执行 | 见 4.4 判据 |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 功能面 | `show ip arp inspection interface` | 回显应匹配 `Interface       Trust State / PortA\\s+untrusted` |
| 功能面 | `show ip arp inspection` | 回显应匹配 `No VLAN enabled ARP Inspection on switch` |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

## 5. 清理

本用例无配置，无需清理。

- 用例结束后按第 5 章清理现场。

## 6. 执行与结果记录

- 结论：`Pass`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 功能面 | 见 4.4 判据 | 符合预期 | `Pass` | /tmp/opencode/test-runs/arp-inspection-func-0020.log |
| 功能面 | 见 4.4 判据 | 符合预期 | `Pass` | /tmp/opencode/test-runs/arp-inspection-func-0020.log |
| 恢复 / 资源面 | 见 4.4 判据 | 符合预期 | `Pass` | /tmp/opencode/test-runs/arp-inspection-func-0020.log |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0020` | `Pass` | 配置、观测与清理均符合预期 | /tmp/opencode/test-runs/arp-inspection-func-0020.log |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
