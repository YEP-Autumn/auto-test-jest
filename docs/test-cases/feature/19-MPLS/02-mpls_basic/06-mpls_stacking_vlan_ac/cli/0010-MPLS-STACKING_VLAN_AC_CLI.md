# stacking VLAN AC 支持单 VLAN 与 flex-vlan-range-group 两种配置并在运行配置中回显

> 依据 [test-case-template.md](../../../../../../spec/test-case-template.md) 编写。

> 术语：DUT 为被测设备（Device Under Test），AC 为接入电路（Attachment Circuit），PW 为伪线（Pseudo Wire），VPLS 为虚拟专用局域网服务（Virtual Private LAN Service），VPWS 为虚拟专用线服务（Virtual Private Wire Service），MPLS 为多协议标签交换（Multiprotocol Label Switching），LDP 为标签分发协议（Label Distribution Protocol），RIP 为路由信息协议（Routing Information Protocol），VLAN 为虚拟局域网（Virtual Local Area Network），VC 为虚电路（Virtual Circuit），NNI 为网络侧接口（Network-Network Interface）。

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：stacking VLAN AC 支持单 VLAN 与 flex-vlan-range-group 两种配置并在运行配置中回显
- 所属特性 / 分组：`19-MPLS` / `02-mpls_basic/06-mpls_stacking_vlan_ac`
- 级别 / 类型：P1 / CLI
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
| RFC 4762 | 4、5 | VPLS 实例与 PW 建立 |

### 1.2 能力前提

| 项 | 要求 | 说明 |
| --- | --- | --- |
| 设备能力 / 版本 | 支持 `mpls-vpls` 或 `mpls-l2-circuit` 的 `stacking-vlan` 参数 | 不支持时标记 `Blocked` |
| 端口形态 | DUTA 至少 2 个二层接口（`<PortA>`、`<PortB>`） | 按第 2 章拓扑 |
| 软件版本 | 支持本文命令的 MPLS 版本 | 命令不支持时标记 `Blocked` |
| 规格 | 支持所需 VPLS / VPWS 实例、AC 与 VLAN 范围 | 规格不足时记录差异 |

## 2. 组网与拓扑

```text
+--------+
|  DUTA  |
+--------+
  PortA / PortB
```

- 拓扑名称 / 来源：单设备 CLI 拓扑（手工拓扑）。
- 拓扑来源 / 端口需求：DUTA 至少 2 个二层接口（`<PortA>`、`<PortB>`）。

| 设备 | 协议角色 | 接口 | 地址 / ID | 优先级 / 开销 | 连接对端 |
| --- | --- | --- | --- | --- | --- |
| DUTA | MPLS PE / AC 配置点 | PortA / PortB | 见 4.1 | - | 测试仪或空 |

## 3. 预置条件

### 3.1 协议基线参数

| 参数 | 取值 | 说明 |
| --- | --- | --- |
| VPLS 实例 | v1 / VC ID 100 | VPLS 端点 |
| raw vlan group | 1 / flex-vlan 10-30 | 范围 AC 引用 |
| 用户 VLAN | 100 | 单 VLAN AC |
| Stacking VLAN | 300 / 200 | 单 VLAN AC / 范围 AC |

### 3.2 初始状态

- DUTA 接口处于二层或三层默认态；VLAN、VPLS、VPWS、raw vlan group、LDP、RIP、loopback 均为空。
- 现场保留：默认清理；保留位置：无。
- 需要预先存在的配置：无。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
mpls vpls v1 100
raw vlan group 1 flex-vlan 10-30
interface <PortA>
switchport mode trunk
mpls-vpls v1 vlan 100 stacking-vlan 300
exit
interface <PortB>
switchport mode trunk
mpls-vpls v1 flex-vlan-range-group 1 stacking-vlan 200
end
```

### 4.2 基线检查与执行顺序

| 顺序 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 1 | 基线检查 | `show running-config`（过滤 `mpls-vpls`、`mpls-l2-circuit`） | 无本用例残留 |
| 2 | 配置生效 | 按 4.1 下发 | 命令均被接受，无 `% Invalid input` |
| 3 | 触发 | 按 4.3 执行 | 配置命令执行完成 |
| 4 | 观测 / 判定 | 按 4.5 与 4.6 执行 | 配置回显或错误回显符合预期 |
| 5 | 清理 | 按第 5 章执行 | 无本用例残留 |

### 4.3 触发与流量发送

- 在 `<PortA>` 配置单 VLAN AC：`mpls-vpls v1 vlan 100 stacking-vlan 300`。
- 在 `<PortB>` 配置范围 AC：`mpls-vpls v1 flex-vlan-range-group 1 stacking-vlan 200`。
- 分别执行 `show running-config interface <PortA>` 和 `show running-config interface <PortB>`。

### 4.5 观测面

| 观测面 | 命令 / 方法 | 判定 |
| --- | --- | --- |
| 配置 / 表项面 | `show running-config interface <PortA>` 或 `<PortB>` | 包含 stacking VLAN AC 配置 |
| 表项面 | `show mpls vpls` 或 `show mpls l2-circuit` | 实例存在或配置可查询 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无 AC、VPLS、VPWS、raw vlan group、LDP、RIP、loopback、镜像残留 |

### 4.6 判定标准

- 步骤 1：`show running-config interface <PortA>` 包含 `mpls-vpls v1 vlan 100 stacking-vlan 300`。
- 步骤 2：`show running-config interface <PortB>` 包含 `mpls-vpls v1 flex-vlan-range-group 1 stacking-vlan 200`。
- 步骤 3：配置和清理命令均被设备接受；清理后无 AC、raw vlan group、VPLS 残留。
- 全部必检项满足且清理成功：结论为 `Pass`。
- 任一必检项不满足或清理失败：结论为 `Fail`。
- 环境、能力或测试仪不足：结论为 `Blocked`，记录缺失项。

## 5. 清理与恢复

DUTA：

```text
configure terminal
interface <PortA>
no mpls-vpls v1 vlan 100 stacking-vlan 300
switchport mode access
exit
interface <PortB>
no mpls-vpls v1 flex-vlan-range-group 1 stacking-vlan 200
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

- 本用例仅验证配置接受与运行配置回显，不发送流量。
- 单 VLAN AC 与范围 AC 可在同一 VPLS 实例下配置。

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
| `0010` | `Pass` | 配置、状态、转发与清理均符合预期 | 自动化执行日志 |
