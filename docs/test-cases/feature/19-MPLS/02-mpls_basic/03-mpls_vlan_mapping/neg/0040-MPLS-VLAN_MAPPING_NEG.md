# vlan mapping 与 mpls ac vlan 互斥校验等 7 个子用例

## 1. 基本信息

- 用例编号：`0040`
- 用例标题：vlan mapping 与 mpls ac vlan 互斥校验等 7 个子用例
- 所属特性 / 分组：`19-MPLS` / `02-mpls_basic` / `03-mpls_vlan_mapping`
- 级别：P1
- 类型：反向

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`mpls` |
| 软件版本 | 支持本用例特性的软件版本，且接受 4.1 中全部命令 |
| License | 支持 VLAN mapping 与 MPLS AC 相关命令 |
| 端口数量 | DUTA 至少 1 个可配置接口（`PortA`） |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

单设备 CLI 用例，无需额外拓扑；设备通过管理网或带内口登录。

## 3. 预置条件

### 3.1 初始状态

- 初始状态：DUT 接口处于默认二层状态；本用例涉及的 VLAN、VRF、协议进程、静态路由、ACL、QoS 对象及隧道均为空；测试仪端口（无）已按第 2 章拓扑连接；设备可通过管理网或带内口登录并进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

各子用例均创建 `vlan 2-500`、`ethernet evc 1`（`dot1q mapped-vlan 300`）及对应 `vlan mapping table vm1` 条目；MPLS AC 所需全局实例按子用例创建。

子用例 0040.1（raw-vlan 10 与 mpls-vpls vlan 10）：

```text
vlan database
vlan 2-500
exit
ethernet evc 1
dot1q mapped-vlan 300
exit
vlan mapping table vm1
raw-vlan 10 evc 1
exit
mpls vpls v1 100
interface PortA
switchport mode trunk
switchport trunk vlan-translation
switchport trunk vlan-translation mapping table vm1
```

子用例 0040.2（raw-vlan 范围 10-20 与 mpls-vpls vlan 15）：

```text
vlan database
vlan 2-500
exit
ethernet evc 1
dot1q mapped-vlan 300
exit
vlan mapping table vm1
raw-vlan 10-20 evc 1
exit
mpls vpls v1 100
interface PortA
switchport mode trunk
switchport trunk vlan-translation
switchport trunk vlan-translation mapping table vm1
```

子用例 0040.3（raw-vlan 10 与 mpls-vpls flex-vlan-range-group 2）：

```text
vlan database
vlan 2-500
exit
ethernet evc 1
dot1q mapped-vlan 300
exit
vlan mapping table vm1
raw-vlan 10 evc 1
exit
raw vlan group 2 flex-vlan 5-15
mpls vpls v1 100
interface PortA
switchport mode trunk
switchport trunk vlan-translation
switchport trunk vlan-translation mapping table vm1
```

子用例 0040.4（raw-vlan 范围 10-20 与 mpls-vpls flex-vlan-range-group 2）：

```text
vlan database
vlan 2-500
exit
ethernet evc 1
dot1q mapped-vlan 300
exit
vlan mapping table vm1
raw-vlan 10-20 evc 1
exit
raw vlan group 2 flex-vlan 5-15
mpls vpls v1 100
interface PortA
switchport mode trunk
switchport trunk vlan-translation
switchport trunk vlan-translation mapping table vm1
```

子用例 0040.5（mpls-vpls range 已绑定时向 mapping 添加重叠 raw-vlan）：

```text
vlan database
vlan 2-500
exit
ethernet evc 1
dot1q mapped-vlan 300
exit
vlan mapping table vm1
raw-vlan 30 evc 1
exit
raw vlan group 2 flex-vlan 5-15
mpls vpls v1 100
interface PortA
switchport mode trunk
switchport trunk vlan-translation
switchport trunk vlan-translation mapping table vm1
mpls-vpls v1 flex-vlan-range-group 2
end
configure terminal
vlan mapping table vm1
```

子用例 0040.6（raw-vlan 10 与 mpls-l2-circuit vlan 10）：

```text
vlan database
vlan 2-500
exit
ethernet evc 1
dot1q mapped-vlan 300
exit
vlan mapping table vm1
raw-vlan 10 evc 1
exit
mpls l2-circuit t1 200 1.1.1.1 raw
interface PortA
switchport mode trunk
switchport trunk vlan-translation
switchport trunk vlan-translation mapping table vm1
```

子用例 0040.7（raw-vlan 范围 10-20 与 mpls-l2-circuit flex-vlan-range-group 2）：

```text
vlan database
vlan 2-500
exit
ethernet evc 1
dot1q mapped-vlan 300
exit
vlan mapping table vm1
raw-vlan 10-20 evc 1
exit
raw vlan group 2 flex-vlan 5-15
mpls l2-circuit t1 200 1.1.1.1 raw
interface PortA
switchport mode trunk
switchport trunk vlan-translation
switchport trunk vlan-translation mapping table vm1
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 各子用例下发上述初始配置 | 按 4.1 在 DUTA 创建 VLAN、EVC、mapping 表、MPLS AC 全局实例并在 `PortA` 应用 mapping table | 初始配置命令均被接受；mapping table 写入运行配置 |
| 观测 | 子用例 0040.1：mapping 已应用时配置 mpls-vpls 单 VLAN，再配置 mpls-vpls 后应用 mapping | DUTA：`mpls-vpls v1 vlan 10`；移除 mapping 后配置 `mpls-vpls v1 vlan 10`；再执行 `switchport trunk vlan-translation mapping table vm1` | 前者回显包含 `MPLS AC vlan conflict with vlan translate`；后者回显包含 `VLAN conflict with mpls ac vlan.`；被拒绝配置不写入运行配置 |
| 观测 | 子用例 0040.2：mapping 范围已应用时配置 mpls-vpls 单 VLAN，再配置 AC 后应用 mapping 范围 | DUTA：`mpls-vpls v1 vlan 15`；移除 mapping 后配置 `mpls-vpls v1 vlan 15`；再执行 `switchport trunk vlan-translation mapping table vm1` | 前者回显包含 `MPLS AC vlan conflict with vlan translate`；后者回显包含 `VLAN conflict with mpls ac vlan.`；被拒绝配置不写入运行配置 |
| 观测 | 子用例 0040.3：mapping 单 VLAN 已应用时配置 mpls-vpls range，再配置 range AC 后应用 mapping | DUTA：`mpls-vpls v1 flex-vlan-range-group 2`；移除 mapping 后配置 `mpls-vpls v1 flex-vlan-range-group 2`；再执行 `switchport trunk vlan-translation mapping table vm1` | 前者回显包含 `Vlan range already in use with vlan mapping`；后者回显包含 `VLAN conflict with mpls ac vlan.`；被拒绝配置不写入运行配置 |
| 观测 | 子用例 0040.4：mapping 范围已应用时配置 mpls-vpls range，再配置 range AC 后应用 mapping | DUTA：`mpls-vpls v1 flex-vlan-range-group 2`；移除 mapping 后配置 `mpls-vpls v1 flex-vlan-range-group 2`；再执行 `switchport trunk vlan-translation mapping table vm1` | 前者回显包含 `Vlan range already in use with vlan mapping`；后者回显包含 `VLAN conflict with mpls ac vlan.`；被拒绝配置不写入运行配置 |
| 观测 | 子用例 0040.5：mpls-vpls range 已绑定时向 mapping table 添加重叠 raw-vlan | DUTA：`vlan mapping table vm1`；`raw-vlan 10 evc 1` | 回显包含 `VLAN conflict with mpls ac vlan.`；运行配置不包含 `raw-vlan 10` |
| 观测 | 子用例 0040.6：mapping 已应用时配置 mpls-l2-circuit 单 VLAN，再配置 AC 后应用 mapping | DUTA：`mpls-l2-circuit t1 vlan 10`；移除 mapping 后配置 `mpls-l2-circuit t1 vlan 10`；再执行 `switchport trunk vlan-translation mapping table vm1` | 前者回显包含 `MPLS AC vlan conflict with vlan translate`；后者回显包含 `VLAN conflict with mpls ac vlan.`；被拒绝配置不写入运行配置 |
| 观测 | 子用例 0040.7：mapping 范围已应用时配置 mpls-l2-circuit range，再配置 range AC 后应用 mapping | DUTA：`mpls-l2-circuit t1 flex-vlan-range-group 2`；移除 mapping 后配置 `mpls-l2-circuit t1 flex-vlan-range-group 2`；再执行 `switchport trunk vlan-translation mapping table vm1` | 前者回显包含 `Vlan range already in use with vlan mapping`；后者回显包含 `VLAN conflict with mpls ac vlan.`；被拒绝配置不写入运行配置 |
| 清理 | 各子用例清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | 子用例 0040.1：DUTA：`mpls-vpls v1 vlan 10`；`switchport trunk vlan-translation mapping table vm1` | 前者回显包含 `MPLS AC vlan conflict with vlan translate`；后者回显包含 `VLAN conflict with mpls ac vlan.` |
| 协议状态面 | 子用例 0040.2：DUTA：`mpls-vpls v1 vlan 15`；`switchport trunk vlan-translation mapping table vm1` | 前者回显包含 `MPLS AC vlan conflict with vlan translate`；后者回显包含 `VLAN conflict with mpls ac vlan.` |
| 协议状态面 | 子用例 0040.3：DUTA：`mpls-vpls v1 flex-vlan-range-group 2`；`switchport trunk vlan-translation mapping table vm1` | 前者回显包含 `Vlan range already in use with vlan mapping`；后者回显包含 `VLAN conflict with mpls ac vlan.` |
| 协议状态面 | 子用例 0040.4：DUTA：`mpls-vpls v1 flex-vlan-range-group 2`；`switchport trunk vlan-translation mapping table vm1` | 前者回显包含 `Vlan range already in use with vlan mapping`；后者回显包含 `VLAN conflict with mpls ac vlan.` |
| 协议状态面 | 子用例 0040.5：DUTA：`raw-vlan 10 evc 1` | 回显包含 `VLAN conflict with mpls ac vlan.` |
| 协议状态面 | 子用例 0040.6：DUTA：`mpls-l2-circuit t1 vlan 10`；`switchport trunk vlan-translation mapping table vm1` | 前者回显包含 `MPLS AC vlan conflict with vlan translate`；后者回显包含 `VLAN conflict with mpls ac vlan.` |
| 协议状态面 | 子用例 0040.7：DUTA：`mpls-l2-circuit t1 flex-vlan-range-group 2`；`switchport trunk vlan-translation mapping table vm1` | 前者回显包含 `Vlan range already in use with vlan mapping`；后者回显包含 `VLAN conflict with mpls ac vlan.` |
| 表项面 | DUTA：`show running-config \| include mpls-vpls`、`show running-config \| include mpls-l2-circuit`、`show running-config \| include vlan-translation`、`show running-config \| include raw-vlan` | 被拒绝的 AC 配置或 mapping table 应用不写入运行配置；被拒绝的 raw-vlan 条目不出现在运行配置；已接受的配置保持写入 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显不包含本用例新增的 VLAN、EVC、mapping table、MPLS AC 配置对象（残留对象数 = 0） |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

子用例 0040.1：

```text
configure terminal
interface PortA
no mpls-vpls v1 vlan 10
no switchport trunk vlan-translation
switchport mode access
exit
no vlan mapping table vm1
no ethernet evc 1
no mpls vpls v1
vlan database
no vlan 2-500
exit
end
```

子用例 0040.2：

```text
configure terminal
interface PortA
no mpls-vpls v1 vlan 15
no switchport trunk vlan-translation
switchport mode access
exit
no vlan mapping table vm1
no ethernet evc 1
no mpls vpls v1
vlan database
no vlan 2-500
exit
end
```

子用例 0040.3、0040.4：

```text
configure terminal
interface PortA
no mpls-vpls v1 flex-vlan-range-group 2
no switchport trunk vlan-translation
switchport mode access
exit
no vlan mapping table vm1
no ethernet evc 1
no raw vlan group 2
no mpls vpls v1
vlan database
no vlan 2-500
exit
end
```

子用例 0040.5：

```text
configure terminal
interface PortA
no mpls-vpls v1 flex-vlan-range-group 2
no switchport trunk vlan-translation mapping table
no switchport trunk vlan-translation
switchport mode access
exit
no vlan mapping table vm1
no ethernet evc 1
no raw vlan group 2
no mpls vpls v1
vlan database
no vlan 2-500
exit
end
```

子用例 0040.6：

```text
configure terminal
interface PortA
no mpls-l2-circuit t1 vlan 10
no switchport trunk vlan-translation
switchport mode access
exit
no vlan mapping table vm1
no ethernet evc 1
no mpls l2-circuit t1
vlan database
no vlan 2-500
exit
end
```

子用例 0040.7：

```text
configure terminal
interface PortA
no mpls-l2-circuit t1 flex-vlan-range-group 2
no switchport trunk vlan-translation
switchport mode access
exit
no vlan mapping table vm1
no ethernet evc 1
no raw vlan group 2
no mpls l2-circuit t1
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
| 步骤：基线 / 各子用例初始配置 | 初始配置命令均被接受，mapping table 写入运行配置 |  |  |  |
| 步骤：观测 / 子用例 0040.1 双向互斥校验 | 两条拒绝命令回显对应冲突信息；被拒绝配置不写入 |  |  |  |
| 步骤：观测 / 子用例 0040.2 双向互斥校验 | 两条拒绝命令回显对应冲突信息；被拒绝配置不写入 |  |  |  |
| 步骤：观测 / 子用例 0040.3 双向互斥校验 | 两条拒绝命令回显对应冲突信息；被拒绝配置不写入 |  |  |  |
| 步骤：观测 / 子用例 0040.4 双向互斥校验 | 两条拒绝命令回显对应冲突信息；被拒绝配置不写入 |  |  |  |
| 步骤：观测 / 子用例 0040.5 动态添加条目校验 | 回显包含 `VLAN conflict with mpls ac vlan.`；`raw-vlan 10` 不写入 |  |  |  |
| 步骤：观测 / 子用例 0040.6 双向互斥校验 | 两条拒绝命令回显对应冲突信息；被拒绝配置不写入 |  |  |  |
| 步骤：观测 / 子用例 0040.7 双向互斥校验 | 两条拒绝命令回显对应冲突信息；被拒绝配置不写入 |  |  |  |
| 步骤：清理 / 各子用例清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 观测：协议状态面 / 各子用例冲突命令回显 | 回显分别包含对应 AC 与 vlan mapping 冲突信息 |  |  |  |
| 观测：表项面 / DUTA：运行配置检查 | 被拒绝配置不写入，已接受配置保持写入 |  |  |  |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |  |  |  |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0040.1` | | | |
| `0040.2` | | | |
| `0040.3` | | | |
| `0040.4` | | | |
| `0040.5` | | | |
| `0040.6` | | | |
| `0040.7` | | | |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
