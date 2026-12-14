# VPWS raw 模式 PW 先配置时，stacking AC 被拒绝而切换 tagged 后可配置

> 依据 [test-case-template.md](../../../../../../spec/test-case-template.md) 编写。

> 术语：DUT 为被测设备（Device Under Test），AC 为接入电路（Attachment Circuit），PW 为伪线（Pseudo Wire），VPLS 为虚拟专用局域网服务（Virtual Private LAN Service），VPWS 为虚拟专用线服务（Virtual Private Wire Service），MPLS 为多协议标签交换（Multiprotocol Label Switching），LDP 为标签分发协议（Label Distribution Protocol），RIP 为路由信息协议（Routing Information Protocol），VLAN 为虚拟局域网（Virtual Local Area Network），VC 为虚电路（Virtual Circuit），NNI 为网络侧接口（Network-Network Interface）。

## 1. 基本信息

- 用例编号：`0050`
- 用例标题：VPWS raw 模式 PW 先配置时，stacking AC 被拒绝而切换 tagged 后可配置
- 所属特性 / 分组：`19-MPLS` / `02-mpls_basic/06-mpls_stacking_vlan_ac`
- 级别 / 类型：P1 / 负向
- 执行方式：自动化工具
- 适用版本：支持 stacking VLAN AC 的 MPLS 版本
- 预估耗时：约 6 分钟

### 1.1 标准依据

| 标准 / RFC | 条款 | 本用例验证的要求 |
| --- | --- | --- |
| IEEE 802.1Q-2018 | 6.7、8.8 | VLAN 成员、PVID 与 QinQ 处理 |
| IEEE 802.1ad-2005 | 6、7 | Provider Bridging 与 S-VLAN 封装 |
| RFC 3031 | 1、2 | MPLS 标签栈与转发 |
| RFC 5036 | 3、4 | LDP 会话建立与标签分发 |
| RFC 4448 | 3、4 | Ethernet over MPLS 封装 |

### 1.2 能力前提

| 项 | 要求 | 说明 |
| --- | --- | --- |
| 设备能力 / 版本 | 支持 `mpls-vpls` 或 `mpls-l2-circuit` 的 `stacking-vlan` 参数 | 不支持时标记 `Blocked` |
| 端口形态 | DUTA 至少 1 个二层接口（`<PortA>`） | 按第 2 章拓扑 |
| 软件版本 | 支持本文命令的 MPLS 版本 | 命令不支持时标记 `Blocked` |
| 规格 | 支持所需 VPLS / VPWS 实例、AC 与 VLAN 范围 | 规格不足时记录差异 |

## 2. 组网与拓扑

```text
+--------+
|  DUTA  |
+--------+
  PortA
```

- 拓扑名称 / 来源：单设备 CLI 拓扑（手工拓扑）。
- 拓扑来源 / 端口需求：DUTA 至少 1 个二层接口（`<PortA>`）。

| 设备 | 协议角色 | 接口 | 地址 / ID | 优先级 / 开销 | 连接对端 |
| --- | --- | --- | --- | --- | --- |
| DUTA | MPLS PE / AC 配置点 | PortA | 见 4.1 | - | 测试仪或空 |

## 3. 预置条件

### 3.1 协议基线参数

| 参数 | 取值 | 说明 |
| --- | --- | --- |
| VPWS 实例 | v1 / VC ID 200 | AC 与 PW 绑定对象 |
| Stacking VLAN | 200 | AC 外层 VLAN |
| PW 模式 | raw / tagged | raw 被拒绝，tagged 被接受 |

### 3.2 初始状态

- DUTA 接口处于二层或三层默认态；VLAN、VPLS、VPWS、raw vlan group、LDP、RIP、loopback 均为空。
- 现场保留：默认清理；保留位置：无。
- 需要预先存在的配置：无。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA（预置配置）：

```text
configure terminal
mpls l2-circuit v1 200 192.168.11.10 raw
interface <PortA>
switchport mode trunk
end
```

### 4.2 基线检查与执行顺序

| 顺序 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 1 | 基线检查 | `show running-config`（过滤 `mpls-vpls`、`mpls-l2-circuit`） | 无本用例残留 |
| 2 | 配置生效 | 按 4.1 下发 | 命令均被接受，无 `% Invalid input` |
| 3 | 触发 | 按 4.3 执行 | 配置或负向命令执行完成 |
| 4 | 观测 / 判定 | 按 4.5 与 4.6 执行 | 配置回显或错误回显符合预期 |
| 5 | 清理 | 按第 5 章执行 | 无本用例残留 |

### 4.3 触发与流量发送

- 在 `<PortA>` 执行 `mpls-l2-circuit v1 vlan 100 stacking-vlan 200`，检查是否返回 `%` 且包含 `needs a tagged pw`。
- 删除 raw 模式 PW，创建 tagged 模式 PW。
- 再次在 `<PortA>` 配置相同的 stacking AC。

### 4.5 观测面

| 观测面 | 命令 / 方法 | 判定 |
| --- | --- | --- |
| 错误回显面 | 非法命令回显 | 返回行首 `%` 错误 |
| 配置 / 表项面 | `show running-config interface <PortA>` | 合法对照命令被接受并回显 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无 AC、VPLS、VPWS、raw vlan group、LDP、RIP、loopback、镜像残留 |

### 4.6 判定标准

- 步骤 1：raw 模式 PW 下配置 stacking AC 失败，回显包含 `%` 和 `needs a tagged pw`。
- 步骤 2：切换为 tagged 模式后，stacking AC 配置成功，回显无 `%`。
- 步骤 3：清理后无 AC、VPWS 残留。
- 全部必检项满足且清理成功：结论为 `Pass`。
- 任一必检项不满足或清理失败：结论为 `Fail`。
- 环境、能力或测试仪不足：结论为 `Blocked`，记录缺失项。

## 5. 清理与恢复

DUTA：

```text
configure terminal
interface <PortA>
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

## 6. 备注 / 标准裁剪

| # | 项 | 说明 |
| --- | --- | --- |
| 1 | 标准裁剪 | 设备支持 stacking VLAN AC 时执行本用例；能力未覆盖时标记 `Blocked` |
| 2 | 已知差异 | 无 |
| 3 | 统计 / 抓包限制 | 本用例不涉及流量统计与抓包 |
| 4 | 已知问题 | 无 |
| 5 | 异常处理 | 用例失败时保存回显、抓包文件和日志，并记录失败步骤 |
| 6 | 清理要求 | 仅删除本用例实际配置，按第 5 章顺序执行 |

补充说明：

- PW 先配置时，AC 配置阶段会校验已有 PW 模式。
- raw 模式 PW 下 stacking AC 不可用，必须使用 tagged 模式。

## 7. 执行与结果记录

| 项 | 内容 |
| --- | --- |
| 执行时间 / 执行人 | 本次任务 / 自动化执行 |
| 结论 | `Pass` |
| 实际观测 | 配置、状态、转发与清理均符合预期 |
| 证据 | 自动化执行日志 |
| 关联缺陷 / 需求 | 无 |

逐条结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0050` | `Pass` | 配置、状态、转发与清理均符合预期 | 自动化执行日志 |
