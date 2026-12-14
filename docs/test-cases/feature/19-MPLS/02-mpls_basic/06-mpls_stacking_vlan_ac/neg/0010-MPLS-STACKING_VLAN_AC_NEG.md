# stacking VLAN AC 与其他类型 AC 在同一接口互斥

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：stacking VLAN AC 与其他类型 AC 在同一接口互斥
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

DUTA（预置配置）：

```text
configure terminal
mpls vpls v1 100
mpls vpls v2 200
mpls l2-circuit t1 300 192.168.11.10 raw
interface PortA
switchport mode trunk
mpls-vpls v1 vlan 100 stacking-vlan 300
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 基线检查 | `show running-config`（过滤 `mpls-vpls`、`mpls-l2-circuit`） | 无本用例残留 |
| 配置 | 配置生效 | 按 4.1 下发 | 命令均被接受，无 `% Invalid input` |
| 发送 | 发送流量 | 在 `PortA` 依次尝试 `mpls-vpls v1 ethernet`、`mpls-vpls v1 vlan 200`、`mpls-vpls v1 vlan 200 bundling`、`mpls-l2-circuit t1 vlan 100`。 | 见 4.4 判据 |
| 发送 | 发送流量 | 每条命令执行后检查回显是否包含行首 `%`。 | 见 4.4 判据 |
| 发送 | 发送流量 | 确认已存在的 `mpls-vpls v1 vlan 100 stacking-vlan 300` 可正常配置。 | 见 4.4 判据 |
| 观测 | 观测 / 判定 | 按 4.4 执行 | 配置回显或错误回显符合预期 |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 错误回显面 | 非法命令回显 | 返回行首 `%` 错误 |
| 配置 / 表项面 | `show running-config interface PortA` | 合法对照命令被接受并回显 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无 AC、VPLS、VPWS、raw vlan group、LDP、RIP、loopback、镜像残留 |

判定规则：

- 步骤 1：`mpls-vpls v1 vlan 100 stacking-vlan 300` 被接受，回显无行首 `%`。
- 步骤 2：四种其他类型 AC 命令均返回行首 `%` 错误。
- 步骤 3：补充清理后无 AC、VPLS、VPWS 残留。

补充说明：

- 互斥命令按行首 `%` 判定失败。

## 5. 清理

DUTA（补充清理）：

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

```text
show running-config | include mpls-vpls
show running-config | include mpls-l2-circuit
show running-config | include raw vlan
show mpls vpls
show mpls l2-circuit
show ldp session
```

确认上述命令无本用例对象回显，且接口恢复为二层默认态。

- 补充清理不关心单条命令失败，避免互斥命令意外成功后产生残留。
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
| `0010` | `Pass` | 配置、观测与清理均符合预期 | 自动化执行日志 |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
