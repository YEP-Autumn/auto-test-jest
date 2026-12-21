# allowed vlan 与 mpls ac vlan 互斥校验等 5 个子用例

## 1. 基本信息

- 用例编号：`0050`
- 用例标题：allowed vlan 与 mpls ac vlan 互斥校验等 5 个子用例
- 所属特性 / 分组：`19-MPLS` / `02-mpls_basic` / `04-mpls_ac_vlan_range`
- 级别：P1
- 类型：反向

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`mpls` |
| 软件版本 | 支持本用例特性的软件版本，且接受 4.1 中全部命令 |
| License | 支持 AC VLAN 范围相关命令 |
| 端口数量 | DUTA 至少 1 个可配置接口（`PortA`） |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

单设备 CLI 用例，无需额外拓扑；设备通过管理网或带内口登录。

## 3. 预置条件

### 3.1 初始状态

- 初始状态：DUT 接口处于默认二层状态；本用例涉及的 VLAN、VRF、协议进程、静态路由、ACL、QoS 对象及隧道均为空；测试仪端口（无）已按第 2 章拓扑连接；设备可通过管理网或带内口登录并进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

子用例 0050.1（单 VLAN 双向互斥）：

```text
configure terminal
vlan database
vlan 2-500
exit
mpls vpls v1 100
interface PortA
switchport mode trunk
switchport trunk allowed vlan add 200
```

子用例 0050.2（VPLS VLAN range 双向互斥）：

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

子用例 0050.3（allowed vlan 范围与单 VLAN 双向互斥）：

```text
configure terminal
vlan database
vlan 2-500
exit
mpls vpls v1 100
interface PortA
switchport mode trunk
switchport trunk allowed vlan add 200-210
```

子用例 0050.4（L2 circuit 单 VLAN 双向互斥）：

```text
configure terminal
vlan database
vlan 2-500
exit
mpls l2-circuit t1 200 1.1.1.1 raw
interface PortA
switchport mode trunk
switchport trunk allowed vlan add 200
```

子用例 0050.5（L2 circuit VLAN range 双向互斥）：

```text
configure terminal
vlan database
vlan 2-500
exit
raw vlan group 1 flex-vlan 200-210
mpls l2-circuit t1 200 1.1.1.1 raw
interface PortA
switchport mode trunk
switchport trunk allowed vlan add 200
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 子用例 0050.1：下发初始配置 | 按 4.1 中 0050.1 在 DUTA 下发配置 | 配置命令均被接受；`show running-config \| include allowed vlan` 包含 `switchport trunk allowed vlan add 200` |
| 观测 | 子用例 0050.1：allowed vlan 已配置时配置 mpls-vpls 单 VLAN | DUTA：`mpls-vpls v1 vlan 200` | 回显包含 `Operation not allowed. The vlan is allowed on this port`；运行配置不包含 `mpls-vpls v1 vlan 200` |
| 观测 | 子用例 0050.1：重置接口后配置 mpls-vpls 单 VLAN 并校验反向拒绝 | DUTA：`switchport mode access`；`switchport mode trunk`；`mpls-vpls v1 vlan 200`；`switchport trunk allowed vlan add 200`；`switchport trunk allowed vlan add 201` | `mpls-vpls v1 vlan 200` 写入运行配置；添加 200 回显包含 `Can't add port to vlan: the vlan is bound on ac port`；添加非重叠的 201 被接受且运行配置不包含 `allowed vlan add 200` |
| 观测 | 子用例 0050.2：allowed vlan 已配置时配置 mpls-vpls range | DUTA：`mpls-vpls v1 flex-vlan-range-group 1` | 回显包含 `Operation not allowed. The vlan is allowed on this port`；运行配置不包含 `mpls-vpls v1 flex-vlan-range-group 1` |
| 观测 | 子用例 0050.2：重置接口后配置 mpls-vpls range 并校验反向拒绝 | DUTA：`switchport mode access`；`switchport mode trunk`；`mpls-vpls v1 flex-vlan-range-group 1`；`switchport trunk allowed vlan add 200`；`switchport trunk allowed vlan add 211` | `mpls-vpls v1 flex-vlan-range-group 1` 写入运行配置；添加 200 回显包含 `Can't add port to vlan: the vlan is bound on ac port`；添加非重叠的 211 被接受且运行配置不包含 `allowed vlan add 200` |
| 观测 | 子用例 0050.3：allowed vlan 范围已配置时配置 mpls-vpls 单 VLAN | DUTA：`mpls-vpls v1 vlan 205` | 回显包含 `Operation not allowed. The vlan is allowed on this port`；运行配置不包含 `mpls-vpls v1 vlan 205` |
| 观测 | 子用例 0050.3：重置接口后配置 mpls-vpls 单 VLAN 并校验反向拒绝范围 | DUTA：`switchport mode access`；`switchport mode trunk`；`mpls-vpls v1 vlan 205`；`switchport trunk allowed vlan add 200-210` | `mpls-vpls v1 vlan 205` 写入运行配置；添加 200-210 回显包含 `Can't add port to vlan: the vlan is bound on ac port`；运行配置不包含 `allowed vlan add 200-210` |
| 观测 | 子用例 0050.4：allowed vlan 已配置时配置 mpls-l2-circuit 单 VLAN | DUTA：`mpls-l2-circuit t1 vlan 200` | 回显包含 `Operation not allowed. The vlan is allowed on this port`；运行配置不包含 `mpls-l2-circuit t1 vlan 200` |
| 观测 | 子用例 0050.4：重置接口后配置 mpls-l2-circuit 单 VLAN 并校验反向拒绝 | DUTA：`switchport mode access`；`switchport mode trunk`；`mpls-l2-circuit t1 vlan 200`；`switchport trunk allowed vlan add 200`；`switchport trunk allowed vlan add 201` | `mpls-l2-circuit t1 vlan 200` 写入运行配置；添加 200 回显包含 `Can't add port to vlan: the vlan is bound on ac port`；添加 201 被接受且运行配置不包含 `allowed vlan add 200` |
| 观测 | 子用例 0050.5：allowed vlan 已配置时配置 mpls-l2-circuit range | DUTA：`mpls-l2-circuit t1 flex-vlan-range-group 1` | 回显包含 `Operation not allowed. The vlan is allowed on this port`；运行配置不包含 `mpls-l2-circuit t1 flex-vlan-range-group 1` |
| 观测 | 子用例 0050.5：重置接口后配置 mpls-l2-circuit range 并校验反向拒绝 | DUTA：`switchport mode access`；`switchport mode trunk`；`mpls-l2-circuit t1 flex-vlan-range-group 1`；`switchport trunk allowed vlan add 200`；`switchport trunk allowed vlan add 211` | `mpls-l2-circuit t1 flex-vlan-range-group 1` 写入运行配置；添加 200 回显包含 `Can't add port to vlan: the vlan is bound on ac port`；添加 211 被接受且运行配置不包含 `allowed vlan add 200` |
| 清理 | 各子用例清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | 子用例 0050.1：DUTA：`mpls-vpls v1 vlan 200`；`switchport trunk allowed vlan add 200` | 前者回显包含 `Operation not allowed. The vlan is allowed on this port`；后者回显包含 `Can't add port to vlan: the vlan is bound on ac port` |
| 协议状态面 | 子用例 0050.2：DUTA：`mpls-vpls v1 flex-vlan-range-group 1`；`switchport trunk allowed vlan add 200` | 前者回显包含 `Operation not allowed. The vlan is allowed on this port`；后者回显包含 `Can't add port to vlan: the vlan is bound on ac port` |
| 协议状态面 | 子用例 0050.3：DUTA：`mpls-vpls v1 vlan 205`；`switchport trunk allowed vlan add 200-210` | 前者回显包含 `Operation not allowed. The vlan is allowed on this port`；后者回显包含 `Can't add port to vlan: the vlan is bound on ac port` |
| 协议状态面 | 子用例 0050.4：DUTA：`mpls-l2-circuit t1 vlan 200`；`switchport trunk allowed vlan add 200` | 前者回显包含 `Operation not allowed. The vlan is allowed on this port`；后者回显包含 `Can't add port to vlan: the vlan is bound on ac port` |
| 协议状态面 | 子用例 0050.5：DUTA：`mpls-l2-circuit t1 flex-vlan-range-group 1`；`switchport trunk allowed vlan add 200` | 前者回显包含 `Operation not allowed. The vlan is allowed on this port`；后者回显包含 `Can't add port to vlan: the vlan is bound on ac port` |
| 表项面 | DUTA：`show running-config \| include mpls-vpls`、`show running-config \| include mpls-l2-circuit`、`show running-config \| include allowed vlan` | 被拒绝的 AC 配置不写入运行配置；被拒绝的 allowed vlan 配置不写入运行配置；非重叠的 allowed vlan（201 或 211）写入运行配置；已接受的 AC 配置保持写入运行配置 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显不包含本用例新增的 VLAN、MPLS AC 与 allowed vlan 配置对象（残留对象数 = 0） |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

子用例 0050.1：

```text
configure terminal
interface PortA
no mpls-vpls v1 vlan 200
switchport mode access
exit
no mpls vpls v1
vlan database
no vlan 2-500
exit
end
```

子用例 0050.3：

```text
configure terminal
interface PortA
no mpls-vpls v1 vlan 205
switchport mode access
exit
no mpls vpls v1
vlan database
no vlan 2-500
exit
end
```

子用例 0050.2：

```text
configure terminal
interface PortA
no mpls-vpls v1 flex-vlan-range-group 1
switchport mode access
exit
no mpls vpls v1
no raw vlan group 1
vlan database
no vlan 2-500
exit
end
```

子用例 0050.4：

```text
configure terminal
interface PortA
no mpls-l2-circuit t1 vlan 200
switchport mode access
exit
no mpls l2-circuit t1
vlan database
no vlan 2-500
exit
end
```

子用例 0050.5：

```text
configure terminal
interface PortA
no mpls-l2-circuit t1 flex-vlan-range-group 1
switchport mode access
exit
no mpls l2-circuit t1
no raw vlan group 1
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
| 步骤：基线 / 子用例 0050.1 初始配置 | `switchport trunk allowed vlan add 200` 写入运行配置 |  |  |  |
| 步骤：观测 / 子用例 0050.1 双向互斥校验 | 两条拒绝命令回显对应冲突信息；非重叠 201 可配置；无冲突配置残留 |  |  |  |
| 步骤：观测 / 子用例 0050.2 双向互斥校验 | 两条拒绝命令回显对应冲突信息；非重叠 211 可配置；无冲突配置残留 |  |  |  |
| 步骤：观测 / 子用例 0050.3 双向互斥校验 | 两条拒绝命令回显对应冲突信息；无冲突配置写入 |  |  |  |
| 步骤：观测 / 子用例 0050.4 双向互斥校验 | 两条拒绝命令回显对应冲突信息；非重叠 201 可配置；无冲突配置残留 |  |  |  |
| 步骤：观测 / 子用例 0050.5 双向互斥校验 | 两条拒绝命令回显对应冲突信息；非重叠 211 可配置；无冲突配置残留 |  |  |  |
| 步骤：清理 / 各子用例清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 观测：协议状态面 / 各子用例冲突命令回显 | 回显分别包含对应 AC 拒绝或 allowed vlan 拒绝信息 |  |  |  |
| 观测：表项面 / DUTA：运行配置检查 | 被拒绝配置不写入，非重叠配置写入，已接受 AC 配置保持 |  |  |  |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |  |  |  |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0050.1` | | | |
| `0050.2` | | | |
| `0050.3` | | | |
| `0050.4` | | | |
| `0050.5` | | | |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
