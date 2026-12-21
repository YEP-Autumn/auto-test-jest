# allowed vlan 与 mpls-vpls AC 类型及 trunk/dot1q flex 接口互斥校验等 12 个子用例

## 1. 基本信息

- 用例编号：`0060`
- 用例标题：allowed vlan 与 mpls-vpls AC 类型及 trunk/dot1q flex 接口互斥校验等 12 个子用例
- 所属特性 / 分组：`19-MPLS` / `02-mpls_basic` / `04-mpls_ac_vlan_range`
- 级别：P1
- 类型：反向

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`mpls` |
| 软件版本 | 支持本用例特性的软件版本，且接受 4.1 中全部命令 |
| License | 支持 MPLS AC、VLAN range 及 dot1q-tunnel flex 相关命令 |
| 端口数量 | DUTA 至少 1 个可配置接口（`PortA`） |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

单设备 CLI 用例，无需额外拓扑；设备通过管理网或带内口登录。

## 3. 预置条件

### 3.1 初始状态

- 初始状态：DUT 接口处于默认二层状态；本用例涉及的 VLAN、VRF、协议进程、静态路由、ACL、QoS 对象及隧道均为空；测试仪端口（无）已按第 2 章拓扑连接；设备可通过管理网或带内口登录并进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

各子用例通用全局配置为 `vlan database`、`vlan 2-500`、`exit`、`mpls vpls v1 100`；使用 VLAN range AC 的子用例额外配置 `raw vlan group 1 flex-vlan 200-210`。接口模式区分 `trunk` 与 `dot1q-tunnel` + `switchport dot1q-tunnel type flex`。

| 子用例 | 接口模式 | 接口预配置 allowed vlan | 待校验 AC 命令 |
| --- | --- | --- | --- |
| 0060.1 | trunk | `switchport trunk allowed vlan add 200` | `mpls-vpls v1 vlan 200 bundling` |
| 0060.2 | trunk | `switchport trunk allowed vlan add 200` | `mpls-vpls v1 vlan 200 stacking-vlan 300` |
| 0060.3 | trunk | `switchport trunk allowed vlan add 200` | `mpls-vpls v1 flex-vlan-range-group 1 bundling` |
| 0060.4 | trunk | `switchport trunk allowed vlan add 200` | `mpls-vpls v1 flex-vlan-range-group 1 stacking-vlan 300` |
| 0060.5 | trunk | `switchport trunk allowed vlan add 200-210` | `mpls-vpls v1 flex-vlan-range-group 1` |
| 0060.6 | dot1q-tunnel type flex | `switchport dot1q-tunnel allowed vlan add 200` | `mpls-vpls v1 vlan 200` |
| 0060.7 | dot1q-tunnel type flex | `switchport dot1q-tunnel allowed vlan add 200` | `mpls-vpls v1 vlan 200 bundling` |
| 0060.8 | dot1q-tunnel type flex | `switchport dot1q-tunnel allowed vlan add 200` | `mpls-vpls v1 vlan 200 stacking-vlan 300` |
| 0060.9 | dot1q-tunnel type flex | `switchport dot1q-tunnel allowed vlan add 200` | `mpls-vpls v1 flex-vlan-range-group 1` |
| 0060.10 | dot1q-tunnel type flex | `switchport dot1q-tunnel allowed vlan add 200` | `mpls-vpls v1 flex-vlan-range-group 1 bundling` |
| 0060.11 | dot1q-tunnel type flex | `switchport dot1q-tunnel allowed vlan add 200` | `mpls-vpls v1 flex-vlan-range-group 1 stacking-vlan 300` |
| 0060.12 | dot1q-tunnel type flex | `switchport dot1q-tunnel allowed vlan add 200-210` | `mpls-vpls v1 flex-vlan-range-group 1` |

trunk 子用例配置示例：

```text
configure terminal
vlan database
vlan 2-500
exit
raw vlan group 1 flex-vlan 200-210
mpls vpls v1 100
interface PortA
switchport mode trunk
switchport trunk allowed vlan add 200
```

dot1q-tunnel type flex 子用例配置示例：

```text
configure terminal
vlan database
vlan 2-500
exit
raw vlan group 1 flex-vlan 200-210
mpls vpls v1 100
interface PortA
switchport mode dot1q-tunnel
switchport dot1q-tunnel type flex
switchport dot1q-tunnel allowed vlan add 200
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 0060.1：trunk 先配置 allowed vlan 200，再配置 `vlan 200 bundling` AC | 按 4.1 下发 0060.1 配置后执行 `mpls-vpls v1 vlan 200 bundling` | 回显包含 `Operation not allowed. The vlan is allowed on this port`；运行配置不包含该 AC |
| 观测 | 0060.1：重置接口后配置 AC，再添加 allowed vlan 200/201 | `switchport mode access`；`switchport mode trunk`；`mpls-vpls v1 vlan 200 bundling`；`switchport trunk allowed vlan add 200`；`switchport trunk allowed vlan add 201` | AC 写入运行配置；200 回显包含 `Can't add port to vlan: the vlan is bound on ac port`；201 被接受且运行配置不包含 `allowed vlan add 200` |
| 观测 | 0060.2：trunk 先配置 allowed vlan 200，再配置 `vlan 200 stacking-vlan 300` AC，并验证反向拒绝 | 按 0060.1 流程将 AC 命令替换为 `mpls-vpls v1 vlan 200 stacking-vlan 300` | 正向回显 `Operation not allowed. The vlan is allowed on this port`；反向添加 200 回显 `Can't add port to vlan: the vlan is bound on ac port`；非重叠 201 被接受 |
| 观测 | 0060.3：trunk allowed vlan 200 与 range AC `bundling` 双向互斥 | 按 4.1 下发 0060.3 配置后分别执行 AC 命令与 `switchport trunk allowed vlan add 200` | 正向回显 `Operation not allowed. The vlan is allowed on this port`；反向回显 `Can't add port to vlan: the vlan is bound on ac port`；非重叠 211 被接受 |
| 观测 | 0060.4：trunk allowed vlan 200 与 range AC `stacking-vlan 300` 双向互斥 | 按 4.1 下发 0060.4 配置后分别执行 AC 命令与 `switchport trunk allowed vlan add 200` | 正向回显 `Operation not allowed. The vlan is allowed on this port`；反向回显 `Can't add port to vlan: the vlan is bound on ac port`；非重叠 211 被接受 |
| 观测 | 0060.5：trunk allowed vlan 范围 200-210 与 range AC 双向互斥 | 按 4.1 下发 0060.5 配置后分别执行 AC 命令与 `switchport trunk allowed vlan add 200-210`；再执行 `switchport trunk allowed vlan add 211-220` | 正向回显 `Operation not allowed. The vlan is allowed on this port`；反向回显 `Can't add port to vlan: the vlan is bound on ac port`；运行配置不包含 `allowed vlan add 200-210`，包含 `allowed vlan add 211-220` |
| 观测 | 0060.6：dot1q-tunnel type flex 先配置 allowed vlan 200，再配置 `vlan 200` AC，并验证反向拒绝 | 按 4.1 下发 0060.6 配置后执行 AC 命令；重置接口后配置 AC，再执行 `switchport dot1q-tunnel allowed vlan add 200` 与 `switchport dot1q-tunnel allowed vlan add 211` | 正向回显 `Operation not allowed. The vlan is allowed on this port`；反向 AC 写入运行配置，添加 200 回显 `VLAN 200 is bound to MPLS AC`；211 被接受且运行配置不包含 200 |
| 观测 | 0060.7：dot1q-tunnel type flex 与 `vlan 200 bundling` 双向互斥 | 按 0060.6 流程将 AC 命令替换为 `mpls-vpls v1 vlan 200 bundling` | 正向回显 `Operation not allowed. The vlan is allowed on this port`；反向添加 200 回显 `VLAN 200 is bound to MPLS AC`；非重叠 211 被接受 |
| 观测 | 0060.8：dot1q-tunnel type flex 与 `vlan 200 stacking-vlan 300` 双向互斥 | 按 0060.6 流程将 AC 命令替换为 `mpls-vpls v1 vlan 200 stacking-vlan 300` | 正向回显 `Operation not allowed. The vlan is allowed on this port`；反向添加 200 回显 `VLAN 200 is bound to MPLS AC`；非重叠 211 被接受 |
| 观测 | 0060.9：dot1q-tunnel type flex 与 range AC 双向互斥 | 按 4.1 下发 0060.9 配置后分别执行 AC 命令与 `switchport dot1q-tunnel allowed vlan add 200` | 正向回显 `Operation not allowed. The vlan is allowed on this port`；反向回显 `VLAN 200 is bound to MPLS AC`；非重叠 211 被接受 |
| 观测 | 0060.10：dot1q-tunnel type flex 与 range AC `bundling` 双向互斥 | 按 4.1 下发 0060.10 配置后分别执行 AC 命令与 `switchport dot1q-tunnel allowed vlan add 200` | 正向回显 `Operation not allowed. The vlan is allowed on this port`；反向回显 `VLAN 200 is bound to MPLS AC`；非重叠 211 被接受 |
| 观测 | 0060.11：dot1q-tunnel type flex 与 range AC `stacking-vlan 300` 双向互斥 | 按 4.1 下发 0060.11 配置后分别执行 AC 命令与 `switchport dot1q-tunnel allowed vlan add 200` | 正向回显 `Operation not allowed. The vlan is allowed on this port`；反向回显 `VLAN 200 is bound to MPLS AC`；非重叠 211 被接受 |
| 观测 | 0060.12：dot1q-tunnel type flex allowed vlan 范围 200-210 与 range AC 双向互斥 | 按 4.1 下发 0060.12 配置后分别执行 AC 命令与 `switchport dot1q-tunnel allowed vlan add 200-210`；再执行 `switchport dot1q-tunnel allowed vlan add 211-220` | 正向回显 `Operation not allowed. The vlan is allowed on this port`；反向回显 `Part of the VLANs add to the port fail`；运行配置不包含 `switchport dot1q-tunnel allowed vlan add 200-210`，包含 `211-220` |
| 清理 | 各子用例清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | 子用例 0060.1：DUTA：`mpls-vpls v1 vlan 200 bundling`；`switchport trunk allowed vlan add 200` | 前者回显包含 `Operation not allowed. The vlan is allowed on this port`；后者回显包含 `Can't add port to vlan: the vlan is bound on ac port` |
| 协议状态面 | 子用例 0060.2：DUTA：`mpls-vpls v1 vlan 200 stacking-vlan 300`；`switchport trunk allowed vlan add 200` | 前者回显包含 `Operation not allowed. The vlan is allowed on this port`；后者回显包含 `Can't add port to vlan: the vlan is bound on ac port` |
| 协议状态面 | 子用例 0060.3、0060.4：DUTA：range AC `bundling`/`stacking-vlan` 命令；`switchport trunk allowed vlan add 200` | 前者回显包含 `Operation not allowed. The vlan is allowed on this port`；后者回显包含 `Can't add port to vlan: the vlan is bound on ac port` |
| 协议状态面 | 子用例 0060.5：DUTA：`mpls-vpls v1 flex-vlan-range-group 1`；`switchport trunk allowed vlan add 200-210` | 前者回显包含 `Operation not allowed. The vlan is allowed on this port`；后者回显包含 `Can't add port to vlan: the vlan is bound on ac port` |
| 协议状态面 | 子用例 0060.6-0060.8：DUTA：vlan AC 命令；`switchport dot1q-tunnel allowed vlan add 200` | 前者回显包含 `Operation not allowed. The vlan is allowed on this port`；后者回显包含 `VLAN 200 is bound to MPLS AC` |
| 协议状态面 | 子用例 0060.9-0060.11：DUTA：range AC 命令；`switchport dot1q-tunnel allowed vlan add 200` | 前者回显包含 `Operation not allowed. The vlan is allowed on this port`；后者回显包含 `VLAN 200 is bound to MPLS AC` |
| 协议状态面 | 子用例 0060.12：DUTA：`mpls-vpls v1 flex-vlan-range-group 1`；`switchport dot1q-tunnel allowed vlan add 200-210` | 前者回显包含 `Operation not allowed. The vlan is allowed on this port`；后者回显包含 `Part of the VLANs add to the port fail` |
| 表项面 | DUTA：`show running-config \| include mpls-vpls`、`show running-config \| include allowed vlan`、`show running-config interface PortA` | 被拒绝的 AC 或 allowed vlan 不写入运行配置；反向拒绝后已接受的 AC 保留；非重叠 allowed vlan（201、211 或 211-220）写入运行配置 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显不包含本用例新增的 VLAN、MPLS AC、VLAN range 及 allowed vlan 配置对象（残留对象数 = 0） |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

各子用例清理均按以下模型执行；先删除 AC 绑定，再恢复接口模式，最后删除全局对象：

```text
configure terminal
interface PortA
no <对应 AC 命令，例如 mpls-vpls v1 vlan 200 或 mpls-vpls v1 flex-vlan-range-group 1>
switchport mode access
exit
no mpls vpls v1
no raw vlan group 1
vlan database
no vlan 2-500
exit
end
```

子用例 0060.1、0060.6、0060.7 删除 `mpls-vpls v1 vlan 200`；子用例 0060.2、0060.8 删除 `mpls-vpls v1 vlan 200 stacking-vlan 300`；子用例 0060.3、0060.4、0060.9、0060.10、0060.11、0060.12 删除对应 `mpls-vpls v1 flex-vlan-range-group 1` 或 `mpls-vpls v1 flex-vlan-range-group 1 stacking-vlan 300`；子用例 0060.5 删除 `mpls-vpls v1 flex-vlan-range-group 1`。

清理后检查：

- 在 DUTA 执行 `show running-config`，确认 4.1 与 4.2 中新增的配置对象均已删除，残留对象数 = 0。
- 清理命令返回成功，无 `% Invalid input`、`% Incomplete command` 等错误回显。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 步骤：观测 / 子用例 0060.1-0060.5 trunk 双向互斥 | 对应拒绝回显正确；非重叠 allowed vlan 可配置；无冲突残留 |  |  |  |
| 步骤：观测 / 子用例 0060.6-0060.12 dot1q-tunnel type flex 双向互斥 | 对应拒绝回显正确；非重叠 allowed vlan 可配置；无冲突残留 |  |  |  |
| 步骤：清理 / 各子用例清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 观测：协议状态面 / 各子用例冲突命令回显 | 回显分别包含对应 AC 拒绝或 allowed vlan 拒绝信息 |  |  |  |
| 观测：表项面 / DUTA：运行配置检查 | 被拒绝配置不写入，非重叠配置写入，已接受 AC 配置保持 |  |  |  |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |  |  |  |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0060.1` | | | |
| `0060.2` | | | |
| `0060.3` | | | |
| `0060.4` | | | |
| `0060.5` | | | |
| `0060.6` | | | |
| `0060.7` | | | |
| `0060.8` | | | |
| `0060.9` | | | |
| `0060.10` | | | |
| `0060.11` | | | |
| `0060.12` | | | |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
