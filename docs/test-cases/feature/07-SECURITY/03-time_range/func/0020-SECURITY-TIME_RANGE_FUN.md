# Time-Range 支持周期时间段与绝对时间段配置

## 1. 基本信息

- 用例编号：`0020`
- 用例标题：Time-Range 支持周期时间段与绝对时间段配置
- 所属特性 / 分组：`07-SECURITY` / `03-time_range/func`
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

DUTA：

```text
configure terminal
time-range tc_periodic
periodic 09:00 daily to 17:00
exit
time-range tc_absolute
absolute start 11:11:00 jun 1 2026 end 00:00:00 may 1 2027
exit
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
| 功能面 | `show time-range tc_periodic` | 回显应包含 `time-range tc_periodic` 与 `periodic 09:00 daily to 17:00` |
| 功能面 | `show time-range tc_absolute` | 回显应包含 `time-range tc_absolute` 与 `absolute start 11:11:00 Jun 01 2026 end 00:00:00 May 01 2027` |
| 功能面 | 按用例步骤 | 周期时间段与绝对时间段可同时存在，互不覆盖 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

判定规则：

- 两条 time-range 均被设备接受。
- 周期规则与绝对规则分别正确显示。
- 清理后 `tc_periodic` 与 `tc_absolute` 均无残留。

## 5. 清理

DUTA：

```text
configure terminal
no time-range tc_periodic
no time-range tc_absolute
end
```

- 用例结束后按第 5 章清理现场。

## 6. 执行与结果记录

- 结论：`Pass`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 功能面 | 见 4.4 判据 | 符合预期 | `Pass` | /tmp/opencode/test-runs/time-range-func-0020.log |
| 功能面 | 见 4.4 判据 | 符合预期 | `Pass` | /tmp/opencode/test-runs/time-range-func-0020.log |
| 功能面 | 见 4.4 判据 | 符合预期 | `Pass` | /tmp/opencode/test-runs/time-range-func-0020.log |
| 恢复 / 资源面 | 见 4.4 判据 | 符合预期 | `Pass` | /tmp/opencode/test-runs/time-range-func-0020.log |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0020` | `Pass` | 配置、观测与清理均符合预期 | /tmp/opencode/test-runs/time-range-func-0020.log |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
