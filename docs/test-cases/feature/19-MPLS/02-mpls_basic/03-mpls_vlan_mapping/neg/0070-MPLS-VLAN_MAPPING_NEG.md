# MPLS AC 已绑定时向已应用 vlan mapping table 动态添加重叠条目校验等 4 个子用例

## 1. 基本信息

- 用例编号：`0070`
- 用例标题：MPLS AC 已绑定时向已应用 vlan mapping table 动态添加重叠条目校验等 4 个子用例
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

各子用例通用全局配置为 `vlan database`、`vlan 2-500`、`exit`、`raw vlan group 1 flex-vlan 200-210`、`ethernet evc 1`、`dot1q mapped-vlan 400`、`exit`、`vlan mapping table vm1`、`raw-vlan 250 evc 1`、`exit`、`mpls vpls v1 100`；使用 `flex-vlan-range-group 3` 的子用例额外配置 `raw vlan group 3 flex-vlan 200-210`。随后在接口应用 `vm1` 并绑定非重叠 AC。

| 子用例 | 接口模式 | 接口应用 vm1 命令 | 已绑定 AC 命令 | 动态添加的被拒绝条目 |
| --- | --- | --- | --- | --- |
| 0070.1 | trunk | `switchport mode trunk`；`switchport trunk vlan-translation`；`switchport trunk vlan-translation mapping table vm1` | `mpls-vpls v1 vlan 200` | `raw-vlan 200 evc 1`；`raw-vlan 200-210 evc 1`；`raw-vlan group 1 evc 1` |
| 0070.2 | trunk | 同 0070.1 | `mpls-vpls v1 flex-vlan-range-group 3` | 同 0070.1 |
| 0070.3 | dot1q-tunnel type flex | `switchport mode dot1q-tunnel`；`switchport dot1q-tunnel type flex`；`switchport dot1q-tunnel vlan mapping table vm1` | `mpls-vpls v1 vlan 200` | 同 0070.1 |
| 0070.4 | dot1q-tunnel type flex | 同 0070.3 | `mpls-vpls v1 flex-vlan-range-group 3` | 同 0070.1 |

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
vlan mapping table vm1
raw-vlan 250 evc 1
exit
mpls vpls v1 100
interface PortA
switchport mode trunk
switchport trunk vlan-translation
switchport trunk vlan-translation mapping table vm1
mpls-vpls v1 vlan 200
```

dot1q-tunnel type flex 子用例配置示例：

```text
configure terminal
vlan database
vlan 2-500
exit
raw vlan group 1 flex-vlan 200-210
ethernet evc 1
dot1q mapped-vlan 400
exit
vlan mapping table vm1
raw-vlan 250 evc 1
exit
mpls vpls v1 100
interface PortA
switchport mode dot1q-tunnel
switchport dot1q-tunnel type flex
switchport dot1q-tunnel vlan mapping table vm1
mpls-vpls v1 vlan 200
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 各子用例先应用非重叠 mapping table `vm1`（`raw-vlan 250`）再绑定 AC（VLAN 200 或 range 200-210） | 按 4.1 在 DUTA 下发配置 | 配置命令均被接受；接口运行配置同时包含 `mapping table vm1` 与对应 AC |
| 观测 | 0070.1：trunk 绑定 `vlan 200` 后向已应用 `vm1` 添加重叠条目 | `configure terminal`；`vlan mapping table vm1`；依次执行 `raw-vlan 200 evc 1`、`raw-vlan 200-210 evc 1`、`raw-vlan group 1 evc 1` | `raw-vlan 200` 与 `raw-vlan 200-210` 回显 `VLAN conflict with mpls ac vlan.`；`raw-vlan group 1` 回显 `VLAN range conflict with mpls ac vlan.`；运行配置仍只包含 `raw-vlan 250 evc 1` |
| 观测 | 0070.2：trunk 绑定 range AC 后向已应用 `vm1` 添加重叠条目 | 同 0070.1 的 3 条动态条目 | 单 VLAN/范围条目回显 `VLAN conflict with mpls ac vlan.`；group 条目回显 `VLAN range conflict with mpls ac vlan.`；运行配置仍只包含 `raw-vlan 250 evc 1` |
| 观测 | 0070.3：dot1q-tunnel type flex 绑定 `vlan 200` 后向已应用 `vm1` 添加重叠条目 | 同 0070.1 的 3 条动态条目 | 单 VLAN/范围条目回显 `VLAN conflict with mpls ac vlan.`；group 条目回显 `VLAN range conflict with mpls ac vlan.`；运行配置仍只包含 `raw-vlan 250 evc 1` |
| 观测 | 0070.4：dot1q-tunnel type flex 绑定 range AC 后向已应用 `vm1` 添加重叠条目 | 同 0070.1 的 3 条动态条目 | 单 VLAN/范围条目回显 `VLAN conflict with mpls ac vlan.`；group 条目回显 `VLAN range conflict with mpls ac vlan.`；运行配置仍只包含 `raw-vlan 250 evc 1` |
| 清理 | 各子用例清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | 0070.1、0070.3、0070.4：DUTA：已绑定 AC 后向已应用 `vm1` 添加 `raw-vlan 200 evc 1`、`raw-vlan 200-210 evc 1` | 回显均包含 `VLAN conflict with mpls ac vlan.` |
| 协议状态面 | 0070.1-0070.4：DUTA：已绑定 AC 后向已应用 `vm1` 添加 `raw-vlan group 1 evc 1` | 回显包含 `VLAN range conflict with mpls ac vlan.` |
| 表项面 | DUTA：`show running-config \| include raw-vlan`、`show running-config interface PortA` | 运行配置仍包含 `raw-vlan 250 evc 1`，不包含被拒绝的 `raw-vlan 200` 或 `raw-vlan group 1`；原 AC 与外层 mapping 应用配置保持 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显不包含本用例新增的 VLAN、EVC、mapping table、MPLS AC 配置对象（残留对象数 = 0） |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

trunk 子用例 0070.1、0070.2：

```text
configure terminal
interface PortA
no mpls-vpls v1 vlan 200
no mpls-vpls v1 flex-vlan-range-group 3
no switchport trunk vlan-translation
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

dot1q-tunnel type flex 子用例 0070.3、0070.4：

```text
configure terminal
interface PortA
no mpls-vpls v1 vlan 200
no mpls-vpls v1 flex-vlan-range-group 3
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

各子用例按实际绑定的 AC 精确删除对应一行 `no mpls-vpls ...`。

清理后检查：

- 在 DUTA 执行 `show running-config`，确认 4.1 与 4.2 中新增的配置对象均已删除，残留对象数 = 0。
- 清理命令返回成功，无 `% Invalid input`、`% Incomplete command` 等错误回显。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 步骤：基线 / mapping 应用后绑定 AC | 初始配置均被接受，接口同时包含 mapping 应用与 AC |  |  |  |
| 步骤：观测 / 子用例 0070.1-0070.4 动态添加重叠条目 | 3 条重叠条目回显对应冲突信息；运行配置仍只有 `raw-vlan 250 evc 1` |  |  |  |
| 步骤：清理 / 各子用例清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 观测：协议状态面 / 各子用例冲突命令回显 | `raw-vlan`/范围命中 `VLAN conflict with mpls ac vlan.`，group 命中 `VLAN range conflict with mpls ac vlan.` |  |  |  |
| 观测：表项面 / DUTA：运行配置检查 | 被拒绝条目未写入，原 `raw-vlan 250 evc 1` 与 AC 保持 |  |  |  |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |  |  |  |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0070.1` | | | |
| `0070.2` | | | |
| `0070.3` | | | |
| `0070.4` | | | |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
