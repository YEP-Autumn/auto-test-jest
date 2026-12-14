# stacking VLAN 0/4095 被拒绝，合法 stacking VLAN 可配置

## 1. 基本信息

- 用例编号：`0030`
- 用例标题：stacking VLAN 0/4095 被拒绝，合法 stacking VLAN 可配置
- 所属特性 / 分组：`19-MPLS` / `02-mpls_basic/06-mpls_stacking_vlan_ac`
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

```text
+--------+
|  DUTA  |
+--------+
  PortA
```

| 设备 | 接口 | 对端设备 | 对端接口 |
| --- | --- | --- | --- |
| DUTA | PortA | 测试仪或空 |  |

## 3. 预置条件

### 3.1 初始状态

- 初始状态：DUTA 接口处于二层或三层默认态；VLAN、VPLS、VPWS、raw vlan group、LDP、RIP、loopback 均为空；需要预先存在的配置：无

## 4. 测试步骤与预期结果

### 4.1 配置

```text
configure terminal
mpls vpls v1 100
raw vlan group 1 flex-vlan 10-30
interface PortA
switchport mode trunk
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 基线检查 | `show running-config`（过滤 `mpls-vpls`、`mpls-l2-circuit`） | 无本用例残留 |
| 配置 | 配置生效 | 按 4.1 下发 | 命令均被接受，无 `% Invalid input` |
| 发送 | 发送流量 | 在 `PortA` 执行 `mpls-vpls v1 vlan 100 stacking-vlan 0`。 | 见 4.4 判据 |
| 发送 | 发送流量 | 在 `PortA` 执行 `mpls-vpls v1 vlan 100 stacking-vlan 4095`。 | 见 4.4 判据 |
| 发送 | 发送流量 | 在 `PortA` 执行 `mpls-vpls v1 flex-vlan-range-group 1 stacking-vlan 0`。 | 见 4.4 判据 |
| 发送 | 发送流量 | 在 `PortA` 执行 `mpls-vpls v1 flex-vlan-range-group 1 stacking-vlan 4095`。 | 见 4.4 判据 |
| 发送 | 发送流量 | 执行合法对照 `mpls-vpls v1 vlan 100 stacking-vlan 300`。 | 见 4.4 判据 |
| 观测 | 观测 / 判定 | 按 4.4 执行 | 配置回显或错误回显符合预期 |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 错误回显面 | 非法命令回显 | 返回行首 `%` 错误 |
| 配置 / 表项面 | `show running-config interface PortA` | 合法对照命令被接受并回显 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无 AC、VPLS、VPWS、raw vlan group、LDP、RIP、loopback、镜像残留 |

补充观测：

在 `interface PortA` 下执行：
```text
mpls-vpls v1 vlan 100 stacking-vlan 0
mpls-vpls v1 vlan 100 stacking-vlan 4095
mpls-vpls v1 flex-vlan-range-group 1 stacking-vlan 0
mpls-vpls v1 flex-vlan-range-group 1 stacking-vlan 4095
```
预期均为非法输入。
再执行合法命令：
```text
mpls-vpls v1 vlan 100 stacking-vlan 300
```
预期配置成功，不出现 `% Invalid input`。

判定规则：

- 0 和 4095 的 stacking VLAN 均被拒绝。
- 合法 stacking VLAN 300 可配置。
- 清理后无 VPLS、raw vlan group、AC 残留。

补充说明：

- 0 和 4095 是 VLAN ID 的非法边界值。
- 合法命令用于确认设备支持 `stacking-vlan` 参数，避免把“命令不支持”误判为“参数被拒绝”。

## 5. 清理

```text
configure terminal
interface PortA
no mpls-vpls v1 vlan 100 stacking-vlan 300
switchport mode access
exit
no raw vlan group 1
no mpls vpls v1
end
```

清理后检查：

```text
show running-config | include mpls-vpls
show running-config | include mpls-l2-circuit
show running-config | include raw vlan
show mpls vpls
show mpls l2-circuit
show ldp session
```

确认上述命令无本用例对象回显，且接口恢复为二层默认态。

- 现场保留：默认清理；保留位置：无。

## 6. 执行与结果记录

- 结论：`Pass`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 错误回显面 | 见 4.4 判据 | 符合预期 | `Pass` | 自动化执行日志 |
| 配置 / 表项面 | 见 4.4 判据 | 符合预期 | `Pass` | 自动化执行日志 |
| 恢复 / 资源面 | 见 4.4 判据 | 符合预期 | `Pass` | 自动化执行日志 |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0030` | `Pass` | 配置、观测与清理均符合预期 | 自动化执行日志 |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
