# mpls-vpls 各模式 AC 与各类型 vlan mapping table 反向互斥校验等 10 个子用例

## 1. 基本信息

- 用例编号：`0060`
- 用例标题：mpls-vpls 各模式 AC 与各类型 vlan mapping table 反向互斥校验等 10 个子用例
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

各子用例通用全局配置为 `vlan database`、`vlan 2-500`、`exit`、`raw vlan group 1 flex-vlan 200-210`、`ethernet evc 1`、`dot1q mapped-vlan 400`、`exit`、`mpls vpls v1 100`；使用 `flex-vlan-range-group 3` 的子用例额外配置 `raw vlan group 3 flex-vlan 200-210`。

| 子用例 | 接口模式 | 已创建 mapping table | 已绑定 AC 命令 | 尝试应用 |
| --- | --- | --- | --- | --- |
| 0060.1 | trunk | `vmsingle`：`raw-vlan 200 evc 1`；`vmrange`：`raw-vlan 200-210 evc 1` | `mpls-vpls v1 vlan 200 bundling` | `switchport trunk vlan-translation mapping table vmsingle` / `vmrange` |
| 0060.2 | trunk | 同 0060.1 | `mpls-vpls v1 vlan 200 stacking-vlan 300` | 同 0060.1 |
| 0060.3 | trunk | 同 0060.1 | `mpls-vpls v1 flex-vlan-range-group 3 bundling` | 同 0060.1 |
| 0060.4 | trunk | 同 0060.1 | `mpls-vpls v1 flex-vlan-range-group 3 stacking-vlan 300` | 同 0060.1 |
| 0060.5 | dot1q-tunnel type flex | `vmsingle`：`raw-vlan 200 evc 1`；`vmrange`：`raw-vlan 200-210 evc 1`；`vmgroup`：`raw-vlan group 1 evc 1`；`vmtranslate`：`raw-vlan-translate 200 evc 1` | `mpls-vpls v1 vlan 200` | `switchport dot1q-tunnel vlan mapping table vmsingle` / `vmrange` / `vmtranslate` / `vmgroup` |
| 0060.6 | dot1q-tunnel type flex | 同 0060.5 | `mpls-vpls v1 vlan 200 bundling` | 同 0060.5 |
| 0060.7 | dot1q-tunnel type flex | 同 0060.5 | `mpls-vpls v1 vlan 200 stacking-vlan 300` | 同 0060.5 |
| 0060.8 | dot1q-tunnel type flex | 同 0060.5 | `mpls-vpls v1 flex-vlan-range-group 3` | 同 0060.5 |
| 0060.9 | dot1q-tunnel type flex | 同 0060.5 | `mpls-vpls v1 flex-vlan-range-group 3 bundling` | 同 0060.5 |
| 0060.10 | dot1q-tunnel type flex | 同 0060.5 | `mpls-vpls v1 flex-vlan-range-group 3 stacking-vlan 300` | 同 0060.5 |

trunk 子用例配置示例：

```text
configure terminal
vlan database
vlan 2-500
exit
raw vlan group 1 flex-vlan 200-210
ethernet evc 1
dot1q mapped-vlan 400
exit
vlan mapping table vmsingle
raw-vlan 200 evc 1
exit
vlan mapping table vmrange
raw-vlan 200-210 evc 1
exit
mpls vpls v1 100
interface PortA
switchport mode trunk
switchport trunk vlan-translation
mpls-vpls v1 vlan 200 bundling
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
vlan mapping table vmsingle
raw-vlan 200 evc 1
exit
vlan mapping table vmrange
raw-vlan 200-210 evc 1
exit
vlan mapping table vmgroup
raw-vlan group 1 evc 1
exit
vlan mapping table vmtranslate
raw-vlan-translate 200 evc 1
exit
mpls vpls v1 100
interface PortA
switchport mode dot1q-tunnel
switchport dot1q-tunnel type flex
mpls-vpls v1 vlan 200
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 各子用例创建 mapping table、全局对象并绑定 AC | 按 4.1 在 DUTA 下发配置 | 所有配置命令均被接受；`show running-config interface PortA` 包含已绑定 AC 命令 |
| 观测 | 0060.1-0060.4：trunk 已绑定对应 AC 后应用重叠 mapping table | `switchport trunk vlan-translation mapping table vmsingle`；`switchport trunk vlan-translation mapping table vmrange` | 两条命令均回显 `VLAN conflict with mpls ac vlan.`；运行配置不包含 `mapping table` 应用行 |
| 观测 | 0060.5-0060.7：dot1q-tunnel type flex 已绑定 vlan AC 后应用各类型重叠 mapping table | `switchport dot1q-tunnel vlan mapping table vmsingle` / `vmrange` / `vmtranslate` / `vmgroup` | 前三条回显 `VLAN conflict with mpls ac vlan.`；`vmgroup` 回显 `VLAN range conflict with mpls ac vlan.`；运行配置不包含 `mapping table` 应用行 |
| 观测 | 0060.8-0060.10：dot1q-tunnel type flex 已绑定 range AC 后应用各类型重叠 mapping table | 同 0060.5 的 4 条 mapping 应用命令 | 前三条回显 `VLAN conflict with mpls ac vlan.`；`vmgroup` 回显 `VLAN range conflict with mpls ac vlan.`；运行配置不包含 `mapping table` 应用行 |
| 清理 | 各子用例清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | 0060.1-0060.7：DUTA：已绑定 vlan AC 后应用 `vmsingle`、`vmrange`、`vmtranslate` | 回显均包含 `VLAN conflict with mpls ac vlan.` |
| 协议状态面 | 0060.8-0060.10：DUTA：已绑定 range AC 后应用 `vmsingle`、`vmrange`、`vmtranslate` | 回显均包含 `VLAN conflict with mpls ac vlan.` |
| 协议状态面 | 0060.5-0060.10：DUTA：已绑定 AC 后应用 `vmgroup`（`raw-vlan group 1 evc 1`） | 回显包含 `VLAN range conflict with mpls ac vlan.` |
| 表项面 | DUTA：`show running-config interface PortA` | 已绑定 AC 配置保持写入运行配置；被拒绝的 mapping table 应用不写入运行配置 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显不包含本用例新增的 VLAN、EVC、mapping table、MPLS AC 配置对象（残留对象数 = 0） |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

trunk 子用例 0060.1-0060.4：

```text
configure terminal
interface PortA
no <对应 AC 命令，例如 mpls-vpls v1 vlan 200 或 mpls-vpls v1 flex-vlan-range-group 3>
no switchport trunk vlan-translation
switchport mode access
exit
no vlan mapping table vmsingle
no vlan mapping table vmrange
no ethernet evc 1
no raw vlan group 1
no raw vlan group 3
no mpls vpls v1
vlan database
no vlan 2-500
exit
end
```

dot1q-tunnel type flex 子用例 0060.5-0060.10：

```text
configure terminal
interface PortA
no <对应 AC 命令，例如 mpls-vpls v1 vlan 200 或 mpls-vpls v1 flex-vlan-range-group 3>
switchport mode access
exit
no vlan mapping table vmsingle
no vlan mapping table vmrange
no vlan mapping table vmgroup
no vlan mapping table vmtranslate
no ethernet evc 1
no raw vlan group 1
no raw vlan group 3
no mpls vpls v1
vlan database
no vlan 2-500
exit
end
```

子用例 0060.1、0060.2、0060.5-0060.7 删除 `mpls-vpls v1 vlan 200` 或 `mpls-vpls v1 vlan 200 stacking-vlan 300`；子用例 0060.3、0060.4、0060.8-0060.10 删除 `mpls-vpls v1 flex-vlan-range-group 3` 或 `mpls-vpls v1 flex-vlan-range-group 3 stacking-vlan 300`。

清理后检查：

- 在 DUTA 执行 `show running-config`，确认 4.1 与 4.2 中新增的配置对象均已删除，残留对象数 = 0。
- 清理命令返回成功，无 `% Invalid input`、`% Incomplete command` 等错误回显。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 步骤：基线 / 各子用例 AC 与 mapping table 配置 | 初始配置均被接受，AC 写入运行配置 |  |  |  |
| 步骤：观测 / 子用例 0060.1-0060.10 应用重叠 mapping table 被拒绝 | 对应冲突回显正确；mapping 应用不写入运行配置 |  |  |  |
| 步骤：清理 / 各子用例清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 观测：协议状态面 / 各子用例冲突命令回显 | 单 VLAN / range AC 命中对应 `VLAN conflict` 或 `VLAN range conflict` 信息 |  |  |  |
| 观测：表项面 / DUTA：接口运行配置检查 | AC 配置保持，mapping table 应用未写入 |  |  |  |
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

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
