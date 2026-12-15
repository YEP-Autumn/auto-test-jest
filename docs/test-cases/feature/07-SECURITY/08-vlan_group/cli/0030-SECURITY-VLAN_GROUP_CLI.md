# VLAN 组成员可添加与删除

## 1. 基本信息

- 用例编号：`0030`
- 用例标题：VLAN 组成员可添加与删除
- 所属特性 / 分组：`07-SECURITY` / `08-vlan_group`
- 级别：P1
- 类型：CLI

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default` |
| 软件版本 | 支持本用例特性的软件版本，且接受 4.1 中全部命令 |
| License | 无 |
| 端口数量 | 无（单设备 CLI 用例，不配置业务接口） |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

单设备 CLI 用例，无需额外拓扑；设备通过管理网或带内口登录。

## 3. 预置条件

### 3.1 初始状态

- 初始状态：DUT 接口处于默认二层状态；本用例涉及的 VLAN、VRF、协议进程、静态路由、ACL、QoS 对象及隧道均为空；设备可通过管理网或带内口登录并进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
vlan database
vlan 310
vlan 320
exit
vlan-group tc_vg
member vlan 310
member vlan 320
exit
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 下发初始配置 | 按 4.1 在 DUTA 下发配置 | 所有配置命令均被接受，无错误回显 |
| 基线 | 查询并校验 | DUTA：`show running-config` | 回显同时包含 `vlan-group tc_vg`；`member vlan 310`；`member vlan 320` |
| 触发 | 下发触发/恢复配置 | DUTA：`vlan-group tc_vg`；`no member vlan 320`；`exit` | 配置命令均执行成功，无错误回显 |
| 观测 | 查询并校验 | DUTA：`show running-config` | 回显不包含 `member vlan 320` |
| 观测 | 查询并校验 | DUTA：`show running-config` | 回显同时包含 `member vlan 310` |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | DUTA：按 4.1/4.2 执行配置命令 | 配置命令逐条执行成功，未出现 `% Invalid input`、`% Incomplete command` 等错误回显 |
| 表项面 | DUTA：`show running-config` | 回显同时包含 `vlan-group tc_vg`；`member vlan 310`；`member vlan 320` |
| 协议状态面 | DUTA：4.2 中触发配置命令 | 触发配置命令逐条执行成功，未出现 `% Invalid input`、`% Incomplete command` 等错误回显 |
| 表项面 | DUTA：`show running-config` | 回显不包含 `member vlan 320` |
| 表项面 | DUTA：`show running-config` | 回显同时包含 `member vlan 310` |
| 恢复 / 资源面 | 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 中不含本用例新增配置对象（残留对象数 = 0） |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

DUTA：

```text
configure terminal
vlan-group tc_vg
no member vlan 310
exit
no vlan-group tc_vg
vlan database
no vlan 310
no vlan 320
exit
end
```

清理后检查：

- 在 DUTA 执行 `show running-config`，确认 4.1 与 4.2 中新增的配置对象均已删除，残留对象数 = 0。
- 清理命令返回成功，无 `% Invalid input`、`% Incomplete command` 等错误回显。

## 6. 执行与结果记录

- 结论：`Pass`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 步骤：基线 / 下发初始配置 | 所有配置命令均被接受，无错误回显 | 实测满足 4.4 判据 | `Pass` | /tmp/opencode/test-runs/vlan-group-cli-0030.log |
| 步骤：基线 / 查询并校验 | 回显同时包含 `vlan-group tc_vg`；`member vlan 310`；`member vlan 320` | 实测满足 4.4 判据 | `Pass` | /tmp/opencode/test-runs/vlan-group-cli-0030.log |
| 步骤：触发 / 下发触发/恢复配置 | 配置命令均执行成功，无错误回显 | 实测满足 4.4 判据 | `Pass` | /tmp/opencode/test-runs/vlan-group-cli-0030.log |
| 步骤：观测 / 查询并校验 | 回显不包含 `member vlan 320` | 实测满足 4.4 判据 | `Pass` | /tmp/opencode/test-runs/vlan-group-cli-0030.log |
| 步骤：观测 / 查询并校验 | 回显同时包含 `member vlan 310` | 实测满足 4.4 判据 | `Pass` | /tmp/opencode/test-runs/vlan-group-cli-0030.log |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留配置 | 实测满足 4.4 判据 | `Pass` | /tmp/opencode/test-runs/vlan-group-cli-0030.log |
| 观测：协议状态面 / DUTA：按 4.1/4.2 执行配置命令 | 配置命令逐条执行成功，未出现 `% Invalid input`、`% Incomplete command` 等错误回显 | 实测满足 4.4 判据 | `Pass` | /tmp/opencode/test-runs/vlan-group-cli-0030.log |
| 观测：表项面 / DUTA：`show running-config` | 回显同时包含 `vlan-group tc_vg`；`member vlan 310`；`member vlan 320` | 实测满足 4.4 判据 | `Pass` | /tmp/opencode/test-runs/vlan-group-cli-0030.log |
| 观测：协议状态面 / DUTA：4.2 中触发配置命令 | 触发配置命令逐条执行成功，未出现 `% Invalid input`、`% Incomplete command` 等错误回显 | 实测满足 4.4 判据 | `Pass` | /tmp/opencode/test-runs/vlan-group-cli-0030.log |
| 观测：表项面 / DUTA：`show running-config` | 回显不包含 `member vlan 320` | 实测满足 4.4 判据 | `Pass` | /tmp/opencode/test-runs/vlan-group-cli-0030.log |
| 观测：表项面 / DUTA：`show running-config` | 回显同时包含 `member vlan 310` | 实测满足 4.4 判据 | `Pass` | /tmp/opencode/test-runs/vlan-group-cli-0030.log |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 中不含本用例新增配置对象（残留对象数 = 0） | 实测满足 4.4 判据 | `Pass` | /tmp/opencode/test-runs/vlan-group-cli-0030.log |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
