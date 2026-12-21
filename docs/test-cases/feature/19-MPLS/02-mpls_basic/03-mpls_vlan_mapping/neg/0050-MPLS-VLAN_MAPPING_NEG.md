# vlan mapping 各 raw-vlan 类型与 mpls-vpls 各模式 AC 互斥校验等 7 个子用例

## 1. 基本信息

- 用例编号：`0050`
- 用例标题：vlan mapping 各 raw-vlan 类型与 mpls-vpls 各模式 AC 互斥校验等 7 个子用例
- 所属特性 / 分组：`19-MPLS` / `02-mpls_basic` / `03-mpls_vlan_mapping`
- 级别：P1
- 类型：反向

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`mpls` |
| 软件版本 | 支持本用例特性的软件版本，且接受 4.1 中全部命令 |
| License | 支持 VLAN mapping、EVC、MPLS AC 及 VLAN range 相关命令 |
| 端口数量 | DUTA 至少 1 个可配置接口（`PortA`） |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

单设备 CLI 用例，无需额外拓扑；设备通过管理网或带内口登录。

## 3. 预置条件

### 3.1 初始状态

- 初始状态：DUT 接口处于默认二层状态；本用例涉及的 VLAN、VRF、协议进程、静态路由、ACL、QoS 对象及隧道均为空；测试仪端口（无）已按第 2 章拓扑连接；设备可通过管理网或带内口登录并进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

各子用例通用全局配置为 `vlan database`、`vlan 2-500`、`exit`、`raw vlan group 1 flex-vlan 200-210`、`raw vlan group 3 flex-vlan 200-210`、`ethernet evc 1`、`dot1q mapped-vlan 400`、`exit`、`mpls vpls v1 100`；使用 `raw-vlan 200 300 evc 2` 的子用例额外创建 `ethernet evc 2` 与 `dot1q mapped-vlan 401`。随后创建 mapping table 并在 `PortA` 应用：

| 子用例 | 接口模式 | mapping table 条目 | 接口应用命令 | 尝试的 AC 组合 |
| --- | --- | --- | --- | --- |
| 0050.1 | trunk | `raw-vlan 200 evc 1` | `switchport trunk vlan-translation`；`switchport trunk vlan-translation mapping table vm1` | `mpls-vpls v1 vlan 200` / `bundling` / `stacking-vlan 300`，`mpls-vpls v1 flex-vlan-range-group 3` / `bundling` / `stacking-vlan 300` |
| 0050.2 | trunk | `raw-vlan 200-210 evc 1` | 同 0050.1 | 同 0050.1 |
| 0050.3 | trunk | `raw-vlan 200 300 evc 2` | 同 0050.1 | `mpls-vpls v1 vlan 200`、`vlan 300`、`vlan 200 bundling`、`vlan 200 stacking-vlan 300`、`vlan 300 stacking-vlan 200` |
| 0050.4 | dot1q-tunnel type flex | `raw-vlan 200 evc 1` | `switchport mode dot1q-tunnel`；`switchport dot1q-tunnel type flex`；`switchport dot1q-tunnel vlan mapping table vm1` | 同 0050.1 的 6 种 AC 组合 |
| 0050.5 | dot1q-tunnel type flex | `raw-vlan 200-210 evc 1` | 同 0050.4 | 同 0050.1 的 6 种 AC 组合 |
| 0050.6 | dot1q-tunnel type flex | `raw-vlan group 1 evc 1` | 同 0050.4 | 同 0050.1 的 6 种 AC 组合 |
| 0050.7 | dot1q-tunnel type flex | `raw-vlan-translate 200 evc 1` | 同 0050.4 | 同 0050.1 的 6 种 AC 组合 |

trunk 子用例配置示例：

```text
configure terminal
vlan database
vlan 2-500
exit
raw vlan group 1 flex-vlan 200-210
raw vlan group 3 flex-vlan 200-210
ethernet evc 1
dot1q mapped-vlan 400
exit
vlan mapping table vm1
raw-vlan 200 evc 1
exit
mpls vpls v1 100
interface PortA
switchport mode trunk
switchport trunk vlan-translation
switchport trunk vlan-translation mapping table vm1
```

dot1q-tunnel type flex 子用例配置示例：

```text
configure terminal
vlan database
vlan 2-500
exit
raw vlan group 1 flex-vlan 200-210
raw vlan group 3 flex-vlan 200-210
ethernet evc 1
dot1q mapped-vlan 400
exit
vlan mapping table vm1
raw-vlan group 1 evc 1
exit
mpls vpls v1 100
interface PortA
switchport mode dot1q-tunnel
switchport dot1q-tunnel type flex
switchport dot1q-tunnel vlan mapping table vm1
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 各子用例创建全局对象、mapping table 并在接口应用 | 按 4.1 在 DUTA 下发配置 | 所有配置命令均被接受；`show running-config interface PortA` 包含对应的 mapping table 应用命令 |
| 观测 | 0050.1：trunk raw-vlan 200 已应用时尝试 VPLS vlan 及 range 各模式 AC | `mpls-vpls v1 vlan 200`、`vlan 200 bundling`、`vlan 200 stacking-vlan 300`、`mpls-vpls v1 flex-vlan-range-group 3`、`... bundling`、`... stacking-vlan 300` | 单 VLAN AC 回显包含 `MPLS AC vlan conflict with vlan translate`；range AC 回显包含 `Vlan range already in use with vlan mapping`；运行配置不包含任何 `mpls-vpls` 配置 |
| 观测 | 0050.2：trunk raw-vlan 范围已应用时尝试 VPLS vlan 及 range 各模式 AC | 同 0050.1 的 6 条 AC 命令 | 单 VLAN AC 回显包含 `MPLS AC vlan conflict with vlan translate`；range AC 回显包含 `Vlan range already in use with vlan mapping`；运行配置不包含任何 `mpls-vpls` 配置 |
| 观测 | 0050.3：trunk raw-vlan 200 300 已应用时尝试 VPLS vlan 各模式 AC | `mpls-vpls v1 vlan 200`、`vlan 300`、`vlan 200 bundling`、`vlan 200 stacking-vlan 300`、`vlan 300 stacking-vlan 200` | 全部回显包含 `MPLS AC vlan conflict with vlan translate`；运行配置不包含任何 `mpls-vpls` 配置 |
| 观测 | 0050.4：dot1q-tunnel type flex raw-vlan 200 已应用时尝试 VPLS vlan 及 range 各模式 AC | 同 0050.1 的 6 条 AC 命令 | 单 VLAN AC 回显包含 `MPLS AC vlan conflict with vlan dot1q-tunnel`；range AC 回显包含 `Vlan range already in use with vlan mapping`；运行配置不包含任何 `mpls-vpls` 配置 |
| 观测 | 0050.5：dot1q-tunnel type flex raw-vlan 范围已应用时尝试 VPLS vlan 及 range 各模式 AC | 同 0050.1 的 6 条 AC 命令 | 单 VLAN AC 回显包含 `MPLS AC vlan conflict with vlan dot1q-tunnel`；range AC 回显包含 `Vlan range already in use with vlan mapping`；运行配置不包含任何 `mpls-vpls` 配置 |
| 观测 | 0050.6：dot1q-tunnel type flex raw-vlan group 已应用时尝试 VPLS vlan 及 range 各模式 AC | 同 0050.1 的 6 条 AC 命令 | 单 VLAN AC 回显包含 `MPLS AC vlan conflict with vlan dot1q-tunnel`；range AC 回显包含 `Vlan range already in use with vlan mapping`；运行配置不包含任何 `mpls-vpls` 配置 |
| 观测 | 0050.7：dot1q-tunnel type flex raw-vlan-translate 已应用时尝试 VPLS vlan 及 range 各模式 AC | 同 0050.1 的 6 条 AC 命令 | 单 VLAN AC 回显包含 `MPLS AC vlan conflict with vlan dot1q-tunnel`；range AC 回显包含 `Vlan range already in use with vlan mapping`；运行配置不包含任何 `mpls-vpls` 配置 |
| 清理 | 各子用例清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | 0050.1、0050.2：DUTA：trunk mapping 已应用后执行 vlan / range AC 命令 | 单 VLAN（含 `bundling`、`stacking-vlan`）回显包含 `MPLS AC vlan conflict with vlan translate`；range AC 回显包含 `Vlan range already in use with vlan mapping` |
| 协议状态面 | 0050.3：DUTA：`raw-vlan 200 300 evc 2` 已应用后执行 vlan AC 命令 | 全部回显包含 `MPLS AC vlan conflict with vlan translate` |
| 协议状态面 | 0050.4-0050.7：DUTA：dot1q-tunnel type flex mapping 已应用后执行 vlan / range AC 命令 | 单 VLAN（含 `bundling`、`stacking-vlan`）回显包含 `MPLS AC vlan conflict with vlan dot1q-tunnel`；range AC 回显包含 `Vlan range already in use with vlan mapping` |
| 表项面 | DUTA：`show running-config \| include mpls-vpls`、`show running-config interface PortA` | 被拒绝的 AC 配置不写入运行配置；原 mapping table 应用配置保持写入 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显不包含本用例新增的 VLAN、EVC、mapping table、MPLS AC 配置对象（残留对象数 = 0） |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

trunk 子用例 0050.1-0050.3：

```text
configure terminal
interface PortA
no switchport trunk vlan-translation
switchport mode access
exit
no vlan mapping table vm1
no ethernet evc 1
no ethernet evc 2
no raw vlan group 1
no raw vlan group 3
no mpls vpls v1
vlan database
no vlan 2-500
exit
end
```

dot1q-tunnel type flex 子用例 0050.4-0050.7：

```text
configure terminal
interface PortA
switchport mode access
exit
no vlan mapping table vm1
no ethernet evc 1
no raw vlan group 1
no raw vlan group 3
no mpls vpls v1
vlan database
no vlan 2-500
exit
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
| 步骤：基线 / 各子用例 mapping 配置 | 初始配置均被接受，mapping table 应用写入运行配置 |  |  |  |
| 步骤：观测 / 子用例 0050.1-0050.7 冲突 AC 全部被拒绝 | 对应冲突回显正确；运行配置不包含任何 `mpls-vpls` 配置 |  |  |  |
| 步骤：清理 / 各子用例清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 观测：协议状态面 / 各子用例冲突命令回显 | 单 VLAN 与 range AC 分别命中对应冲突信息 |  |  |  |
| 观测：表项面 / DUTA：运行配置检查 | 被拒绝 AC 不写入，原 mapping 配置保持 |  |  |  |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |  |  |  |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0050.1` | | | |
| `0050.2` | | | |
| `0050.3` | | | |
| `0050.4` | | | |
| `0050.5` | | | |
| `0050.6` | | | |
| `0050.7` | | | |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
