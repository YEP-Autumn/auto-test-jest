# 一个接口只能配置一个mpls vlan range ac 等 3 个子用例

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：一个接口只能配置一个mpls vlan range ac 等 3 个子用例
- 所属特性 / 分组：`19-MPLS` / `02-mpls_basic` / `04-mpls_ac_vlan_range`
- 级别：P1
- 类型：反向

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`mpls` |
| 软件版本 | 支持本用例特性的软件版本，且接受 4.1 中全部命令 |
| License | 支持AC VLAN 范围相关命令 |
| 端口数量 | DUTA 至少 1 个可配置接口（`PortA`） |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

单设备 CLI 用例，无需额外拓扑；设备通过管理网或带内口登录。

## 3. 预置条件

### 3.1 初始状态

- 初始状态：DUT 接口处于默认二层状态；本用例涉及的 VLAN、VRF、协议进程、静态路由、ACL、QoS 对象及隧道均为空；测试仪端口（无）已按第 2 章拓扑连接；设备可通过管理网或带内口登录并进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

子用例 0010.1（一个接口只能配置一个mpls vlan range ac）：

DUTA：

```text
configure terminal
mpls vpls v1 100
raw vlan group 1 flex-vlan 10-20
raw vlan group 2 flex-vlan 20-30
interface PortA
switchport mode trunk
mpls-vpls v1 flex-vlan-range-group 1
```

子用例 0010.2（同一个接口上dot1q-tunnel type flex raw vlan group不能和 mpls vlan range ac同时使用）：

DUTA：

```text
configure terminal
mpls vpls v1 100
raw vlan group 1 flex-vlan 10-20
raw vlan group 2 flex-vlan 20-30
ethernet evc 1
dot1q mapped-vlan 100
exit
vlan mapping table vm1
raw-vlan group 1 evc 1
exit
interface PortA
switchport mode dot1q-tunnel
switchport dot1q-tunnel type flex
switchport dot1q-tunnel vlan mapping table vm1
```

子用例 0010.3（接口配置mpls vlan range ac后, 不能向dot1q-tunnel type flex 的vlan mapping table中添加 raw vlan group条目）：

DUTA：

```text
configure terminal
mpls vpls v1 100
raw vlan group 1 flex-vlan 10-20
raw vlan group 2 flex-vlan 20-30
ethernet evc 1
dot1q mapped-vlan 100
exit
vlan mapping table vm1
exit
interface PortA
switchport mode dot1q-tunnel
switchport dot1q-tunnel type flex
switchport dot1q-tunnel vlan mapping table vm1
mpls-vpls v1 flex-vlan-range-group 1
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 子用例 0010.1：下发初始配置 | 按 4.1 在 DUTA 下发配置 | 所有配置命令均被接受，无错误回显 |
| 基线 | 子用例 0010.1：查询并校验 | DUTA：`mpls-vpls v2 flex-vlan-range-group 2` | 回显包含 `Vlan range only can config one vpls ac on same interface` |
| 触发 | 子用例 0010.1：下发触发/恢复配置 | DUTA：`end` | 命令执行成功，退出全局配置模式 |
| 清理 | 子用例 0010.1：清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |
| 基线 | 子用例 0010.2：下发初始配置 | 按 4.1 在 DUTA 下发配置 | 所有配置命令均被接受，无错误回显 |
| 基线 | 子用例 0010.2：查询并校验 | DUTA：`mpls-vpls v1 flex-vlan-range-group 2` | 回显包含 `Vlan range already in use with vlan mapping` |
| 触发 | 子用例 0010.2：下发触发/恢复配置 | DUTA：`no switchport dot1q-tunnel vlan mapping table` | 命令执行成功，接口取消 dot1q-tunnel vlan mapping table 绑定 |
| 触发 | 子用例 0010.2：下发触发/恢复配置 | DUTA：`mpls-vpls v1 flex-vlan-range-group 2` | 命令执行成功，接口绑定 mpls-vpls v1 的 flex-vlan-range-group 2 |
| 观测 | 子用例 0010.2：查询并校验 | DUTA：`switchport dot1q-tunnel vlan mapping table vm1` | 回显包含 `VLAN range conflict with mpls ac vlan` |
| 触发 | 子用例 0010.2：下发触发/恢复配置 | DUTA：`end` | 命令执行成功，退出全局配置模式 |
| 清理 | 子用例 0010.2：清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |
| 基线 | 子用例 0010.3：下发初始配置 | 按 4.1 在 DUTA 下发配置 | 所有配置命令均被接受，无错误回显 |
| 触发 | 子用例 0010.3：进入 vlan mapping table 模式 | DUTA：`configure terminal；vlan mapping table vm1` | 命令执行成功，进入 vlan mapping table vm1 配置视图 |
| 观测 | 子用例 0010.3：查询并校验 | DUTA：`raw-vlan group 2 evc 1` | 回显包含 `VLAN range conflict with mpls ac vlan` |
| 触发 | 子用例 0010.3：下发触发/恢复配置 | DUTA：`end` | 命令执行成功，退出全局配置模式 |
| 清理 | 子用例 0010.3：清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | 子用例 0010.1：DUTA：`mpls-vpls v2 flex-vlan-range-group 2` | 回显包含 `Vlan range only can config one vpls ac on same interface` |
| 表项面 | 子用例 0010.1：DUTA：配置表项检查 | 4.1 中新增的配置对象已建立并写入设备运行配置/表项，无错误回显 |
| 计数 / 告警面 | 子用例 0010.1：DUTA：告警与日志检查 | 设备无新增异常告警或错误日志 |
| 恢复 / 资源面 | 子用例 0010.1：第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |
| 协议状态面 | 子用例 0010.2：DUTA：`mpls-vpls v1 flex-vlan-range-group 2` | 回显包含 `Vlan range already in use with vlan mapping` |
| 协议状态面 | 子用例 0010.2：DUTA：`switchport dot1q-tunnel vlan mapping table vm1` | 回显包含 `VLAN range conflict with mpls ac vlan` |
| 表项面 | 子用例 0010.2：DUTA：配置表项检查 | 4.1 中新增的配置对象已建立并写入设备运行配置/表项，无错误回显 |
| 恢复 / 资源面 | 子用例 0010.2：第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |
| 协议状态面 | 子用例 0010.3：DUTA：`raw-vlan group 2 evc 1` | 回显包含 `VLAN range conflict with mpls ac vlan` |
| 表项面 | 子用例 0010.3：DUTA：配置表项检查 | 4.1 中新增的配置对象已建立并写入设备运行配置/表项，无错误回显 |
| 计数 / 告警面 | 子用例 0010.3：DUTA：告警与日志检查 | 设备无新增异常告警或错误日志 |
| 恢复 / 资源面 | 子用例 0010.3：第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

子用例 0010.1（一个接口只能配置一个mpls vlan range ac）：

DUTA：

```text
configure terminal
interface PortA
no mpls-vpls v1 flex-vlan-range-group 1
switchport mode access
exit
no raw vlan group 1
no raw vlan group 2
no mpls vpls v1
end
```

清理后检查：

- 在 DUTA 执行 `show running-config`，确认 4.1 与 4.2 中新增的配置对象均已删除，残留对象数 = 0。
- 清理命令返回成功，无 `% Invalid input`、`% Incomplete command` 等错误回显。

子用例 0010.2（同一个接口上dot1q-tunnel type flex raw vlan group不能和 mpls vlan range ac同时使用）：

DUTA：

```text
configure terminal
interface PortA
no mpls-vpls v1 flex-vlan-range-group 2
switchport mode access
exit
no vlan mapping table vm1
no ethernet evc 1
no raw vlan group 1
no raw vlan group 2
no mpls vpls v1
end
```

清理后检查：

- 在 DUTA 执行 `show running-config`，确认 4.1 与 4.2 中新增的配置对象均已删除，残留对象数 = 0。
- 清理命令返回成功，无 `% Invalid input`、`% Incomplete command` 等错误回显。

子用例 0010.3（接口配置mpls vlan range ac后, 不能向dot1q-tunnel type flex 的vlan mapping table中添加 raw vlan group条目）：

DUTA：

```text
configure terminal
interface PortA
no mpls-vpls v1 flex-vlan-range-group 1
switchport mode access
exit
no vlan mapping table vm1
no ethernet evc 1
no raw vlan group 1
no raw vlan group 2
no mpls vpls v1
end
```

清理后检查：

- 在 DUTA 执行 `show running-config`，确认 4.1 与 4.2 中新增的配置对象均已删除，残留对象数 = 0。
- 清理命令返回成功，无 `% Invalid input`、`% Incomplete command` 等错误回显。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 步骤：基线 / 子用例 0010.1：下发初始配置 | 所有配置命令均被接受，无错误回显 |  |  |  |
| 步骤：基线 / 子用例 0010.1：查询并校验 | 回显包含 `Vlan range only can config one vpls ac on same interface` |  |  |  |
| 步骤：触发 / 子用例 0010.1：下发触发/恢复配置 | 命令执行成功，退出全局配置模式 |  |  |  |
| 步骤：清理 / 子用例 0010.1：清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 步骤：基线 / 子用例 0010.2：下发初始配置 | 所有配置命令均被接受，无错误回显 |  |  |  |
| 步骤：基线 / 子用例 0010.2：查询并校验 | 回显包含 `Vlan range already in use with vlan mapping` |  |  |  |
| 步骤：触发 / 子用例 0010.2：下发触发/恢复配置 | 命令执行成功，接口取消 dot1q-tunnel vlan mapping table 绑定 |  |  |  |
| 步骤：触发 / 子用例 0010.2：下发触发/恢复配置 | 命令执行成功，接口绑定 mpls-vpls v1 的 flex-vlan-range-group 2 |  |  |  |
| 步骤：观测 / 子用例 0010.2：查询并校验 | 回显包含 `VLAN range conflict with mpls ac vlan` |  |  |  |
| 步骤：触发 / 子用例 0010.2：下发触发/恢复配置 | 命令执行成功，退出全局配置模式 |  |  |  |
| 步骤：清理 / 子用例 0010.2：清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 步骤：基线 / 子用例 0010.3：下发初始配置 | 所有配置命令均被接受，无错误回显 |  |  |  |
| 步骤：触发 / 子用例 0010.3：进入 vlan mapping table 模式 | 命令执行成功，进入 vlan mapping table vm1 配置视图 |  |  |  |
| 步骤：观测 / 子用例 0010.3：查询并校验 | 回显包含 `VLAN range conflict with mpls ac vlan` |  |  |  |
| 步骤：触发 / 子用例 0010.3：下发触发/恢复配置 | 命令执行成功，退出全局配置模式 |  |  |  |
| 步骤：清理 / 子用例 0010.3：清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 观测：协议状态面 / 子用例 0010.1：DUTA：`mpls-vpls v2 flex-vlan-range-group 2` | 回显包含 `Vlan range only can config one vpls ac on same interface` |  |  |  |
| 观测：表项面 / 子用例 0010.1：DUTA：配置表项检查 | 4.1 中新增的配置对象已建立并写入设备运行配置/表项，无错误回显 |  |  |  |
| 观测：计数 / 告警面 / 子用例 0010.1：DUTA：告警与日志检查 | 设备无新增异常告警或错误日志 |  |  |  |
| 观测：恢复 / 资源面 / 子用例 0010.1：第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |  |  |  |
| 观测：协议状态面 / 子用例 0010.2：DUTA：`mpls-vpls v1 flex-vlan-range-group 2` | 回显包含 `Vlan range already in use with vlan mapping` |  |  |  |
| 观测：协议状态面 / 子用例 0010.2：DUTA：`switchport dot1q-tunnel vlan mapping table vm1` | 回显包含 `VLAN range conflict with mpls ac vlan` |  |  |  |
| 观测：表项面 / 子用例 0010.2：DUTA：配置表项检查 | 4.1 中新增的配置对象已建立并写入设备运行配置/表项，无错误回显 |  |  |  |
| 观测：恢复 / 资源面 / 子用例 0010.2：第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |  |  |  |
| 观测：协议状态面 / 子用例 0010.3：DUTA：`raw-vlan group 2 evc 1` | 回显包含 `VLAN range conflict with mpls ac vlan` |  |  |  |
| 观测：表项面 / 子用例 0010.3：DUTA：配置表项检查 | 4.1 中新增的配置对象已建立并写入设备运行配置/表项，无错误回显 |  |  |  |
| 观测：计数 / 告警面 / 子用例 0010.3：DUTA：告警与日志检查 | 设备无新增异常告警或错误日志 |  |  |  |
| 观测：恢复 / 资源面 / 子用例 0010.3：第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |  |  |  |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0010.1` |  |  |  |
| `0010.2` |  |  |  |
| `0010.3` |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
