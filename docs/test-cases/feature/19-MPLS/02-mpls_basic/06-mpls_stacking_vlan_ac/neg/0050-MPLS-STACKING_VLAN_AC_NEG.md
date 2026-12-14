# VPWS raw 模式 PW 先配置时，stacking AC 被拒绝而切换 tagged 后可配置

## 1. 基本信息

- 用例编号：`0050`
- 用例标题：VPWS raw 模式 PW 先配置时，stacking AC 被拒绝而切换 tagged 后可配置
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
mpls l2-circuit v1 200 192.168.11.10 raw
interface PortA
switchport mode trunk
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 基线检查 | `show running-config`（过滤 `mpls-vpls`、`mpls-l2-circuit`） | 无本用例残留 |
| 配置 | 配置生效 | 按 4.1 下发 | 命令均被接受，无 `% Invalid input` |
| 发送 | 发送流量 | 在 `PortA` 执行 `mpls-l2-circuit v1 vlan 100 stacking-vlan 200`，检查是否返回 `%` 且包含 `needs a tagged pw`。 | 见 4.4 判据 |
| 发送 | 发送流量 | 删除 raw 模式 PW，创建 tagged 模式 PW。 | 见 4.4 判据 |
| 发送 | 发送流量 | 再次在 `PortA` 配置相同的 stacking AC。 | 见 4.4 判据 |
| 观测 | 观测 / 判定 | 按 4.4 执行 | 配置回显或错误回显符合预期 |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 错误回显面 | 非法命令回显 | 返回行首 `%` 错误 |
| 配置 / 表项面 | `show running-config interface PortA` | 合法对照命令被接受并回显 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无 AC、VPLS、VPWS、raw vlan group、LDP、RIP、loopback、镜像残留 |

判定规则：

- 步骤 1：raw 模式 PW 下配置 stacking AC 失败，回显包含 `%` 和 `needs a tagged pw`。
- 步骤 2：切换为 tagged 模式后，stacking AC 配置成功，回显无 `%`。
- 步骤 3：清理后无 AC、VPWS 残留。

补充说明：

- PW 先配置时，AC 配置阶段会校验已有 PW 模式。
- raw 模式 PW 下 stacking AC 不可用，必须使用 tagged 模式。

## 5. 清理

DUTA：

```text
configure terminal
interface PortA
no mpls-l2-circuit v1 vlan 100 stacking-vlan 200
switchport mode access
exit
no mpls l2-circuit v1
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
| `0050` | `Pass` | 配置、观测与清理均符合预期 | 自动化执行日志 |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
