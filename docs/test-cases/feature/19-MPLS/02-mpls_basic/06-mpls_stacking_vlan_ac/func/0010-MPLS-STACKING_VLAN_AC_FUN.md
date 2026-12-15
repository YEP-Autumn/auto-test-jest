# 配置 VPLS stacking VLAN AC 后 VPLS 状态为 Up 且 AC 配置正确

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：配置 VPLS stacking VLAN AC 后 VPLS 状态为 Up 且 AC 配置正确
- 所属特性 / 分组：`19-MPLS` / `02-mpls_basic` / `06-mpls_stacking_vlan_ac`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 支持 `mpls-vpls` 或 `mpls-l2-circuit` 的 `stacking-vlan` 参数；支持所需 VPLS / VPWS 实例、AC 与 VLAN 范围 |
| 软件版本 | 支持本文命令的 MPLS 版本 |
| License | 无 |
| 端口数量 | DUTA / DUTB 各至少 3 个接口（`PortA`、`PortC`、`PortD`） |
| 测试仪端口数量 | 2 个（StreamPort.A、StreamPort.B） |

## 2. 组网与拓扑

```text
                        +--------+                   +--------+
                        |        |--PortA <=> PortA--|        |
StreamPort.A <=> PortD--|  DUTA  |                   |  DUTB  |--PortD <=> StreamPort.B
                        |        |--PortC <=> PortC--|        |
                        +--------+                   +--------+
```

| 设备 | 接口 | 对端设备 | 对端接口 |
| --- | --- | --- | --- |
| 测试仪 | StreamPort.A | DUTA | PortD |
| DUTA | PortA | DUTB | PortA |
| DUTA | PortC | DUTB | PortC |
| DUTB | PortD | 测试仪 | StreamPort.B |

## 3. 预置条件

### 3.1 初始状态

- 初始状态：DUT 接口处于默认二层状态；本用例涉及的 VLAN、VRF、协议进程、静态路由、ACL、QoS 对象及隧道均为空；测试仪端口（StreamPort.A、StreamPort.B）已按第 2 章拓扑连接；设备可通过管理网或带内口登录并进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
interface PortA
no switchport
label-switching
ip address 11.11.9.1/24
enable-ldp
exit
interface PortD
switchport mode trunk
mpls-vpls v1 vlan 100 stacking-vlan 300
exit
interface loopback0
ip address 11.11.1.1/32
exit
mpls vpls v1 100
vpls-peer 11.11.4.4 tagged
exit
router rip
network 11.11.0.0/16
exit
router ldp
router-id 11.11.1.1
targeted-peer 11.11.4.4
transport-address 11.11.1.1
end
```

DUTB：

```text
configure terminal
interface PortA
no switchport
label-switching
ip address 11.11.9.2/24
enable-ldp
exit
interface PortD
switchport mode trunk
mpls-vpls v1 vlan 100 stacking-vlan 300
exit
interface loopback0
ip address 11.11.4.4/32
exit
mpls vpls v1 100
vpls-peer 11.11.1.1 tagged
exit
router rip
network 11.11.0.0/16
exit
router ldp
router-id 11.11.4.4
targeted-peer 11.11.1.1
transport-address 11.11.4.4
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 下发初始配置 | 按 4.1 在 DUTA、DUTB 下发配置 | 所有配置命令均被接受，无错误回显 |
| 基线 | 等待就绪并检查 | DUTA：`show ldp session` | 在 60s 内轮询，回显包含 `11.11.4.4`、`OPERATIONAL` |
| 基线 | 等待就绪并检查 | DUTB：`show ldp session` | 在 60s 内轮询，回显包含 `11.11.1.1`、`OPERATIONAL` |
| 基线 | 等待就绪并检查 | DUTA：`show ldp vpls` | 在 60s 内轮询，回显包含 `Up` |
| 基线 | 等待就绪并检查 | DUTB：`show ldp vpls` | 在 60s 内轮询，回显包含 `Up` |
| 基线 | 查询并校验 | DUTA：`show running-config interface PortD` | 回显同时包含 `switchport mode trunk`；`mpls-vpls v1 vlan 100 stacking-vlan 300` |
| 基线 | 查询并校验 | DUTB：`show running-config interface PortD` | 回显同时包含 `switchport mode trunk`；`mpls-vpls v1 vlan 100 stacking-vlan 300` |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | DUTA：`show ldp session` | 在 60s 内轮询，回显包含 `11.11.4.4`、`OPERATIONAL` |
| 协议状态面 | DUTB：`show ldp session` | 在 60s 内轮询，回显包含 `11.11.1.1`、`OPERATIONAL` |
| 协议状态面 | DUTA：`show ldp vpls` | 在 60s 内轮询，回显包含 `Up` |
| 协议状态面 | DUTB：`show ldp vpls` | 在 60s 内轮询，回显包含 `Up` |
| 表项面 | DUTA：`show running-config interface PortD` | 回显同时包含 `switchport mode trunk`；`mpls-vpls v1 vlan 100 stacking-vlan 300` |
| 表项面 | DUTB：`show running-config interface PortD` | 回显同时包含 `switchport mode trunk`；`mpls-vpls v1 vlan 100 stacking-vlan 300` |
| 计数 / 告警面 | DUTA：告警与日志检查 | 设备无新增异常告警或错误日志 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

DUTA：

```text
configure terminal
interface PortA
disable-ldp
switchport
exit
interface PortD
no mpls-vpls v1 vlan 100 stacking-vlan 300
switchport mode access
exit
no interface loopback 0
no mpls vpls v1
no router rip
no router ldp
end
```

DUTB：

```text
configure terminal
interface PortA
disable-ldp
switchport
exit
interface PortD
no mpls-vpls v1 vlan 100 stacking-vlan 300
switchport mode access
exit
no interface loopback 0
no mpls vpls v1
no router rip
no router ldp
end
```

清理后检查：

- 在 DUTA、DUTB 执行 `show running-config`，确认 4.1 与 4.2 中新增的配置对象均已删除，残留对象数 = 0。
- 清理命令返回成功，无 `% Invalid input`、`% Incomplete command` 等错误回显。

## 6. 执行与结果记录

- 结论：`Pass`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 步骤：基线 / 下发初始配置 | 所有配置命令均被接受，无错误回显 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `11.11.4.4`、`OPERATIONAL` | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `11.11.1.1`、`OPERATIONAL` | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `Up` | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `Up` | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 步骤：基线 / 查询并校验 | 回显同时包含 `switchport mode trunk`；`mpls-vpls v1 vlan 100 stacking-vlan 300` | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 步骤：基线 / 查询并校验 | 回显同时包含 `switchport mode trunk`；`mpls-vpls v1 vlan 100 stacking-vlan 300` | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留配置 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 观测：协议状态面 / DUTA：`show ldp session` | 在 60s 内轮询，回显包含 `11.11.4.4`、`OPERATIONAL` | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 观测：协议状态面 / DUTB：`show ldp session` | 在 60s 内轮询，回显包含 `11.11.1.1`、`OPERATIONAL` | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 观测：协议状态面 / DUTA：`show ldp vpls` | 在 60s 内轮询，回显包含 `Up` | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 观测：协议状态面 / DUTB：`show ldp vpls` | 在 60s 内轮询，回显包含 `Up` | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 观测：表项面 / DUTA：`show running-config interface PortD` | 回显同时包含 `switchport mode trunk`；`mpls-vpls v1 vlan 100 stacking-vlan 300` | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 观测：表项面 / DUTB：`show running-config interface PortD` | 回显同时包含 `switchport mode trunk`；`mpls-vpls v1 vlan 100 stacking-vlan 300` | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 观测：计数 / 告警面 / DUTA：告警与日志检查 | 设备无新增异常告警或错误日志 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0010` | `Pass` | 配置、观测与清理均满足判据 | 自动化执行日志 |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
