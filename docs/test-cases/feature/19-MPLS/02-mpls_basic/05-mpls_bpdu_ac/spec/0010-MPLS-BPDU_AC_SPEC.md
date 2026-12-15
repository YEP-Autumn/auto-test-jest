# 配置1k MPLS VPLS

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：配置1k MPLS VPLS
- 所属特性 / 分组：`19-MPLS` / `02-mpls_basic` / `05-mpls_bpdu_ac`
- 级别：P1
- 类型：规格

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`mpls`；支持至少 1024 个 VPLS 实例 |
| 软件版本 | 支持本用例特性的软件版本，且接受 4.1 中全部命令 |
| License | 支持BPDU AC相关命令 |
| 端口数量 | 至少 3 个可配置接口 |
| 测试仪端口数量 | 2 个（StreamPort.A、StreamPort.B） |

## 2. 组网与拓扑

```text
                        +--------+                   +--------+
StreamPort.A <=> PortD--|  DUTA  |--PortA <=> PortA--|  DUTB  |--PortB--+
                        +--------+                   +--------+         |
                                                                        |
                                                     +--------+         |
                             StreamPort.B <=> PortD--|  DUTC  |--PortB--+
                                                     +--------+
```

| 设备 | 接口 | 对端设备 | 对端接口 |
| --- | --- | --- | --- |
| 测试仪 | StreamPort.A | DUTA | PortD |
| DUTA | PortA | DUTB | PortA |
| DUTB | PortB | DUTC | PortB |
| DUTC | PortD | 测试仪 | StreamPort.B |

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
ip address 1.1.1.1/24
enable-ldp
exit
interface PortD
switchport mode trunk
mpls-vpls v1 vlan 2
exit
interface loopback1
ip address 11.1.1.1/32
exit
mpls vpls v1 1
vpls-peer 11.3.1.1 raw
exit
router rip
network 1.1.1.0/25
network 11.0.0.0/8
exit
router ldp
router-id 11.1.1.1
targeted-peer 11.3.1.1
transport-address 11.1.1.1
end
```

DUTB：

```text
configure terminal
interface PortA
no switchport
label-switching
ip address 1.1.1.2/24
enable-ldp
exit
interface PortB
no switchport
label-switching
ip address 2.2.2.2/24
enable-ldp
exit
interface loopback0
ip address 11.2.1.1/32
exit
router rip
network 11.0.0.0/8
network 1.1.1.0/24
network 2.2.2.0/24
exit
router ldp
router-id 11.2.1.1
end
```

DUTC：

```text
configure terminal
interface PortB
no switchport
label-switching
ip address 2.2.2.1/24
enable-ldp
exit
interface PortD
switchport mode trunk
mpls-vpls v1 vlan 2
exit
interface loopback1
ip address 11.3.1.1/32
exit
mpls vpls v1 1
vpls-peer 11.1.1.1 raw
exit
router rip
network 11.0.0.0/8
network 2.2.2.0/24
exit
router ldp
router-id 11.3.1.1
targeted-peer 11.1.1.1
transport-address 11.3.1.1
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 下发初始配置 | 按 4.1 在 DUTA、DUTB、DUTC 下发配置 | 所有配置命令均被接受，无错误回显 |
| 配置 | 批量创建 VPLS 实例（DUTA） | DUTA：`configure terminal`；依次对 i = 2..1024 执行 `mpls vpls v{i} {i}`、`vpls-peer 11.3.1.1 raw`、`exit`（共 1023 个实例）；`end`；`show running-config \| include mpls vpls` | 配置命令均被接受；`show running-config \| include mpls vpls` 回显中`mpls vpls v` 开头的实例条数 ≥ 1024（实例编号 2 至 1024，含基线 v1） |
| 配置 | 批量创建 VPLS 实例（DUTC） | DUTC：`configure terminal`；依次对 i = 2..1024 执行 `mpls vpls v{i} {i}`、`vpls-peer 11.1.1.1 raw`、`exit`（共 1023 个实例）；`end`；`show running-config \| include mpls vpls` | 配置命令均被接受；`show running-config \| include mpls vpls` 回显中`mpls vpls v` 开头的实例条数 ≥ 1024（实例编号 2 至 1024，含基线 v1） |
| 配置 | 批量绑定 AC（DUTA） | DUTA：`configure terminal`；`interface PortD`；依次对 i = 2..1024 执行 `mpls-vpls v{i} vlan {i + 1}`（共 1023 条绑定）；`end`；`show running-config \| include mpls-vpls` | 配置命令均被接受；`show running-config \| include mpls-vpls` 回显中`mpls-vpls v` 开头的 VLAN 绑定条数 ≥ 1023（实例编号 2 至 1024，VLAN 编号 3 至 1025） |
| 配置 | 批量绑定 AC（DUTC） | DUTC：`configure terminal`；`interface PortD`；依次对 i = 2..1024 执行 `mpls-vpls v{i} vlan {i + 1}`（共 1023 条绑定）；`end`；`show running-config \| include mpls-vpls` | 配置命令均被接受；`show running-config \| include mpls-vpls` 回显中`mpls-vpls v` 开头的 VLAN 绑定条数 ≥ 1023（实例编号 2 至 1024，VLAN 编号 3 至 1025） |
| 基线 | 等待就绪并检查 | DUTB：`show ldp session` | 在 60s 内轮询，回显包含 `11.1.1.1`、`OPERATIONAL` |
| 基线 | 等待就绪并检查 | DUTB：`show ldp session` | 在 30s 内轮询，回显包含 `11.3.1.1`、`OPERATIONAL` |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 表项面 | DUTA：`show running-config \| include mpls vpls` | `mpls vpls v` 开头的实例条数 ≥ 1024（实例编号 2 至 1024，含基线 v1） |
| 表项面 | DUTC：`show running-config \| include mpls vpls` | `mpls vpls v` 开头的实例条数 ≥ 1024（实例编号 2 至 1024，含基线 v1） |
| 表项面 | DUTA：`show running-config \| include mpls-vpls` | `mpls-vpls v` 开头的 VLAN 绑定条数 ≥ 1023（实例编号 2 至 1024，VLAN 编号 3 至 1025） |
| 表项面 | DUTC：`show running-config \| include mpls-vpls` | `mpls-vpls v` 开头的 VLAN 绑定条数 ≥ 1023（实例编号 2 至 1024，VLAN 编号 3 至 1025） |
| 协议状态面 | DUTB：`show ldp session` | 在 60s 内轮询，回显包含 `11.1.1.1`、`OPERATIONAL` |
| 协议状态面 | DUTB：`show ldp session` | 在 30s 内轮询，回显包含 `11.3.1.1`、`OPERATIONAL` |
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
no mpls-vpls v1 vlan 2
switchport mode access
exit
no interface loopback 1
no mpls vpls v1
no router rip
no router ldp
end
```

DUTB：

```text
configure terminal
interface PortB
disable-ldp
switchport
exit
interface PortA
disable-ldp
switchport
exit
no interface loopback 0
no router rip
no router ldp
end
```

DUTC：

```text
configure terminal
interface PortB
disable-ldp
switchport
exit
interface PortD
no mpls-vpls v1 vlan 2
switchport mode access
exit
no interface loopback 1
no mpls vpls v1
no router rip
no router ldp
end
```

批量清理顺序说明：实际清理时先执行 DUTA、DUTC 的接口绑定批量删除，再执行上文基础清理，最后执行 VPLS 实例批量删除。

清理 4.2 中批量创建的实例与绑定：

- DUTA：依次执行 `interface PortD` 下 `no mpls-vpls v2 vlan 3` 至 `no mpls-vpls v1024 vlan 1025`（共 1023 条），最后依次执行 `no mpls vpls v2` 至 `no mpls vpls v1024`（共 1023 条），退出配置模式并保存执行结果。
- DUTC：依次执行 `interface PortD` 下 `no mpls-vpls v2 vlan 3` 至 `no mpls-vpls v1024 vlan 1025`（共 1023 条），最后依次执行 `no mpls vpls v2` 至 `no mpls vpls v1024`（共 1023 条），退出配置模式并保存执行结果。

清理后检查：

- 在 DUTA、DUTB、DUTC 执行 `show running-config`，确认 4.1 与 4.2 中新增的配置对象均已删除，残留对象数 = 0。
- 清理命令返回成功，无 `% Invalid input`、`% Incomplete command` 等错误回显。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 步骤：基线 / 下发初始配置 | 所有配置命令均被接受，无错误回显 |  |  |  |
| 步骤：配置 / 批量创建 VPLS 实例（DUTA） | 配置命令均被接受；`show running-config \| include mpls vpls` 回显中`mpls vpls v` 开头的实例条数 ≥ 1024（实例编号 2 至 1024，含基线 v1） |  |  |  |
| 步骤：配置 / 批量创建 VPLS 实例（DUTC） | 配置命令均被接受；`show running-config \| include mpls vpls` 回显中`mpls vpls v` 开头的实例条数 ≥ 1024（实例编号 2 至 1024，含基线 v1） |  |  |  |
| 步骤：配置 / 批量绑定 AC（DUTA） | 配置命令均被接受；`show running-config \| include mpls-vpls` 回显中`mpls-vpls v` 开头的 VLAN 绑定条数 ≥ 1023（实例编号 2 至 1024，VLAN 编号 3 至 1025） |  |  |  |
| 步骤：配置 / 批量绑定 AC（DUTC） | 配置命令均被接受；`show running-config \| include mpls-vpls` 回显中`mpls-vpls v` 开头的 VLAN 绑定条数 ≥ 1023（实例编号 2 至 1024，VLAN 编号 3 至 1025） |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `11.1.1.1`、`OPERATIONAL` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 30s 内轮询，回显包含 `11.3.1.1`、`OPERATIONAL` |  |  |  |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 观测：表项面 / DUTA：`show running-config \| include mpls vpls` | `mpls vpls v` 开头的实例条数 ≥ 1024（实例编号 2 至 1024，含基线 v1） |  |  |  |
| 观测：表项面 / DUTC：`show running-config \| include mpls vpls` | `mpls vpls v` 开头的实例条数 ≥ 1024（实例编号 2 至 1024，含基线 v1） |  |  |  |
| 观测：表项面 / DUTA：`show running-config \| include mpls-vpls` | `mpls-vpls v` 开头的 VLAN 绑定条数 ≥ 1023（实例编号 2 至 1024，VLAN 编号 3 至 1025） |  |  |  |
| 观测：表项面 / DUTC：`show running-config \| include mpls-vpls` | `mpls-vpls v` 开头的 VLAN 绑定条数 ≥ 1023（实例编号 2 至 1024，VLAN 编号 3 至 1025） |  |  |  |
| 观测：协议状态面 / DUTB：`show ldp session` | 在 60s 内轮询，回显包含 `11.1.1.1`、`OPERATIONAL` |  |  |  |
| 观测：协议状态面 / DUTB：`show ldp session` | 在 30s 内轮询，回显包含 `11.3.1.1`、`OPERATIONAL` |  |  |  |
| 观测：计数 / 告警面 / DUTA：告警与日志检查 | 设备无新增异常告警或错误日志 |  |  |  |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
