# 私有 VLAN community 主机端口与辅助 VLAN 关联

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：私有 VLAN community 主机端口与辅助 VLAN 关联
- 所属特性 / 分组：`07-SECURITY` / `15-private_vlan`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default` |
| 软件版本 | 支持本用例特性的软件版本，且接受 4.1 中全部命令 |
| License | 无 |
| 端口数量 | 至少 1 个可配置接口（DUTA） |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

单设备用例，无需额外拓扑；设备通过管理网或带内口登录。

## 3. 预置条件

### 3.1 初始状态

- 初始状态：DUT 接口处于默认二层状态；本用例涉及的 VLAN、VRF、协议进程、静态路由、ACL、QoS 对象及隧道均为空；设备可通过管理网或带内口登录并进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
vlan database
vlan 100
vlan 200
exit
interface PortA
switchport mode private-vlan host
switchport private-vlan 100 community-vlan 200
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 下发初始配置 | 按 4.1 在 DUTA 下发配置 | 所有配置命令均被接受，无错误回显 |
| 基线 | 查询并校验 | DUTA：`show running-config interface PortA` | 回显同时包含 `switchport mode private-vlan host`；`switchport private-vlan 100 community-vlan 200` |
| 基线 | 查询并校验 | DUTA：`show private-vlan interface PortA` | 回显同时包含 `Private vlan mode: community`；`Primary vlan id  : 100`；`Secondary vlan id: 200` |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | DUTA：按 4.1/4.2 执行配置命令 | 配置命令逐条执行成功，未出现 `% Invalid input`、`% Incomplete command` 等错误回显 |
| 表项面 | DUTA：`show running-config interface PortA` | 回显同时包含 `switchport mode private-vlan host`；`switchport private-vlan 100 community-vlan 200` |
| 表项面 | DUTA：`show private-vlan interface PortA` | 回显同时包含 `Private vlan mode: community`；`Primary vlan id  : 100`；`Secondary vlan id: 200` |
| 恢复 / 资源面 | 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 中不含本用例新增配置对象（残留对象数 = 0） |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

DUTA：

```text
configure terminal
interface PortA
no switchport private-vlan
switchport mode access
exit
vlan database
no vlan 100
no vlan 200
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
| 步骤：基线 / 下发初始配置 | 所有配置命令均被接受，无错误回显 | 实测满足 4.4 判据 | `Pass` | /tmp/opencode/test-runs/private-vlan-func-0010.log |
| 步骤：基线 / 查询并校验 | 回显同时包含 `switchport mode private-vlan host`；`switchport private-vlan 100 community-vlan 200` | 实测满足 4.4 判据 | `Pass` | /tmp/opencode/test-runs/private-vlan-func-0010.log |
| 步骤：基线 / 查询并校验 | 回显同时包含 `Private vlan mode: community`；`Primary vlan id  : 100`；`Secondary vlan id: 200` | 实测满足 4.4 判据 | `Pass` | /tmp/opencode/test-runs/private-vlan-func-0010.log |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留配置 | 实测满足 4.4 判据 | `Pass` | /tmp/opencode/test-runs/private-vlan-func-0010.log |
| 观测：协议状态面 / DUTA：按 4.1/4.2 执行配置命令 | 配置命令逐条执行成功，未出现 `% Invalid input`、`% Incomplete command` 等错误回显 | 实测满足 4.4 判据 | `Pass` | /tmp/opencode/test-runs/private-vlan-func-0010.log |
| 观测：表项面 / DUTA：`show running-config interface PortA` | 回显同时包含 `switchport mode private-vlan host`；`switchport private-vlan 100 community-vlan 200` | 实测满足 4.4 判据 | `Pass` | /tmp/opencode/test-runs/private-vlan-func-0010.log |
| 观测：表项面 / DUTA：`show private-vlan interface PortA` | 回显同时包含 `Private vlan mode: community`；`Primary vlan id  : 100`；`Secondary vlan id: 200` | 实测满足 4.4 判据 | `Pass` | /tmp/opencode/test-runs/private-vlan-func-0010.log |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 中不含本用例新增配置对象（残留对象数 = 0） | 实测满足 4.4 判据 | `Pass` | /tmp/opencode/test-runs/private-vlan-func-0010.log |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
