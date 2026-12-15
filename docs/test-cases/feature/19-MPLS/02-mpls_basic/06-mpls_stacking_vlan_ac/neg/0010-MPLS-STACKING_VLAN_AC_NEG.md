# stacking VLAN AC 与其他类型 AC 在同一接口互斥

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：stacking VLAN AC 与其他类型 AC 在同一接口互斥
- 所属特性 / 分组：`19-MPLS` / `02-mpls_basic` / `06-mpls_stacking_vlan_ac`
- 级别：P1
- 类型：反向

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 支持 `mpls-vpls` 或 `mpls-l2-circuit` 的 `stacking-vlan` 参数；支持所需 VPLS / VPWS 实例、AC 与 VLAN 范围 |
| 软件版本 | 支持本文命令的 MPLS 版本 |
| License | 无 |
| 端口数量 | DUTA 至少 1 个二层接口（`PortA`） |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

单设备 CLI 用例，无需额外拓扑；设备通过管理网或带内口登录。

## 3. 预置条件

### 3.1 初始状态

- 初始状态：DUT 接口处于默认二层状态；本用例涉及的 VLAN、VRF、协议进程、静态路由、ACL、QoS 对象及隧道均为空；测试仪端口（无）已按第 2 章拓扑连接；设备可通过管理网或带内口登录并进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
mpls vpls v1 100
mpls vpls v2 200
mpls l2-circuit t1 300 192.168.11.10 raw
interface PortA
switchport mode trunk
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 下发初始配置 | 按 4.1 在 DUTA 下发配置 | 所有配置命令均被接受，无错误回显 |
| 观测 | 校验合法与互斥 AC 配置 | DUTA：`configure terminal；interface PortA；mpls-vpls v1 vlan 100 stacking-vlan 300；mpls-vpls v1 ethernet；mpls-vpls v1 vlan 200；mpls-vpls v1 vlan 200 bundling；mpls-l2-circuit t1 vlan 100；end` | 合法命令 `mpls-vpls v1 vlan 100 stacking-vlan 300` 回显无行首 `% ` 错误；4 条其他类型 AC 命令回显均包含行首 `% ` 错误 |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |
### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | DUTA：接口 PortA 下配置 `mpls-vpls v1 vlan 100 stacking-vlan 300` 与 4 条互斥 AC 命令（`mpls-vpls v1 ethernet`、`mpls-vpls v1 vlan 200`、`mpls-vpls v1 vlan 200 bundling`、`mpls-l2-circuit t1 vlan 100`） | 合法命令 `mpls-vpls v1 vlan 100 stacking-vlan 300` 回显无行首 `% ` 错误；4 条互斥命令回显均包含行首 `% ` 错误 |
| 表项面 | DUTA：配置表项检查 | 4.1 中新增的配置对象已建立并写入设备运行配置/表项，无错误回显 |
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
no mpls-vpls v1 vlan 100 stacking-vlan 300
no mpls-vpls v1
no mpls-vpls v2
no mpls-l2-circuit t1 vlan 100
no mpls-l2-circuit t1 bpdu-forward
switchport mode access
exit
no mpls vpls v1
no mpls vpls v2
no mpls l2-circuit t1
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
| 步骤：基线 / 下发初始配置 | 所有配置命令均被接受，无错误回显 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 步骤：观测 / 校验合法与互斥 AC 配置 | 合法命令 `mpls-vpls v1 vlan 100 stacking-vlan 300` 回显无行首 `% ` 错误；4 条其他类型 AC 命令回显均包含行首 `% ` 错误 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留配置 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 观测：协议状态面 / DUTA：接口 PortA 下配置 `mpls-vpls v1 vlan 100 stacking-vlan 300` 与 4 条互斥 AC 命令（`mpls-vpls v1 ethernet`、`mpls-vpls v1 vlan 200`、`mpls-vpls v1 vlan 200 bundling`、`mpls-l2-circuit t1 vlan 100`） | 合法命令 `mpls-vpls v1 vlan 100 stacking-vlan 300` 回显无行首 `% ` 错误；4 条互斥命令回显均包含行首 `% ` 错误 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 观测：表项面 / DUTA：配置表项检查 | 4.1 中新增的配置对象已建立并写入设备运行配置/表项，无错误回显 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 观测：计数 / 告警面 / DUTA：告警与日志检查 | 设备无新增异常告警或错误日志 | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） | 实测满足 4.4 判据 | `Pass` | 自动化执行日志 |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0010` | `Pass` | 配置、观测与清理均满足判据 | 自动化执行日志 |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
