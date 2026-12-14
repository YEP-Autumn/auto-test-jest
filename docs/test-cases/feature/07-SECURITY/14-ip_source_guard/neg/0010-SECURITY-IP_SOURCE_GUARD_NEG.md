# IP Source Guard 非法 MAC 与非法 IP 绑定被拒绝

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：IP Source Guard 非法 MAC 与非法 IP 绑定被拒绝
- 所属特性 / 分组：`07-SECURITY` / `14-ip_source_guard/neg`
- 级别：P1
- 类型：反向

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

DUTA：

```text
configure terminal
ip source binding mac bad.mac vlan 1 ip 10.0.0.2 interface PortA
ip source binding mac 0011.2233.4455 vlan 1 ip 300.1.1.1 interface PortA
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
| 功能面 | 按用例步骤 | 非法 MAC `bad.mac` 必须返回 `% Invalid MAC address.` |
| 功能面 | 按用例步骤 | 非法 IP `300.1.1.1` 必须返回 `% Invalid input detected at '^' marker.` |
| 功能面 | 按用例步骤 | 两个非法绑定均不产生表项 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

判定规则：

- 非法 MAC 与非法 IP 绑定均被设备拒绝。
- `show ip source binding` 中不出现对应条目。

## 5. 清理

本用例只下发非法命令，设备拒绝后不产生配置，无需清理。

- 用例结束后按第 5 章清理现场。

## 6. 执行与结果记录

- 结论：`Pass`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 功能面 | 见 4.4 判据 | 符合预期 | `Pass` | /tmp/opencode/test-runs/ipsg-neg-0010.log |
| 功能面 | 见 4.4 判据 | 符合预期 | `Pass` | /tmp/opencode/test-runs/ipsg-neg-0010.log |
| 功能面 | 见 4.4 判据 | 符合预期 | `Pass` | /tmp/opencode/test-runs/ipsg-neg-0010.log |
| 恢复 / 资源面 | 见 4.4 判据 | 符合预期 | `Pass` | /tmp/opencode/test-runs/ipsg-neg-0010.log |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0010` | `Pass` | 配置、观测与清理均符合预期 | /tmp/opencode/test-runs/ipsg-neg-0010.log |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
