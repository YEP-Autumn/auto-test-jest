# VPLS stacking VLAN AC 配置 control-word 后同一接口多用户 VLAN 均可携带控制字并正常转发

> 依据 [test-case-template.md](../../../../../../spec/test-case-template.md) 编写。

> 术语：DUT 为被测设备（Device Under Test），AC 为接入电路（Attachment Circuit），PW 为伪线（Pseudo Wire），VPLS 为虚拟专用局域网服务（Virtual Private LAN Service），VPWS 为虚拟专用线服务（Virtual Private Wire Service），MPLS 为多协议标签交换（Multiprotocol Label Switching），LDP 为标签分发协议（Label Distribution Protocol），RIP 为路由信息协议（Routing Information Protocol），VLAN 为虚拟局域网（Virtual Local Area Network），VC 为虚电路（Virtual Circuit），NNI 为网络侧接口（Network-Network Interface）。

## 1. 基本信息

- 用例编号：`0120`
- 用例标题：VPLS stacking VLAN AC 配置 control-word 后同一接口多用户 VLAN 均可携带控制字并正常转发
- 所属特性 / 分组：`19-MPLS` / `02-mpls_basic/06-mpls_stacking_vlan_ac`
- 级别 / 类型：P1 / 功能
- 执行方式：自动化工具
- 适用版本：支持 stacking VLAN AC 的 MPLS 版本
- 预估耗时：约 8 分钟

### 1.1 标准依据

| 标准 / RFC | 条款 | 本用例验证的要求 |
| --- | --- | --- |
| IEEE 802.1Q-2018 | 6.7、8.8 | VLAN 成员、PVID 与 QinQ 处理 |
| IEEE 802.1ad-2005 | 6、7 | Provider Bridging 与 S-VLAN 封装 |
| RFC 3031 | 1、2 | MPLS 标签栈与转发 |
| RFC 5036 | 3、4 | LDP 会话建立与标签分发 |
| RFC 4448 | 3、4 | Ethernet over MPLS 封装 |
| RFC 4762 | 4、5 | VPLS 实例与 PW 建立 |
| RFC 4385 | 3、4 | PW 控制字封装 |

### 1.2 能力前提

| 项 | 要求 | 说明 |
| --- | --- | --- |
| 设备能力 / 版本 | 支持 `mpls-vpls` 或 `mpls-l2-circuit` 的 `stacking-vlan` 参数 | 不支持时标记 `Blocked` |
| 端口形态 | DUTA 至少 3 个接口（`<PortA>`、`<PortB>`、`<PortD>`），DUTB 至少 2 个（`<PortA>`、`<PortD>`） | 按第 2 章拓扑 |
| 软件版本 | 支持本文命令的 MPLS 版本 | 命令不支持时标记 `Blocked` |
| 规格 | 支持所需 VPLS / VPWS 实例、AC 与 VLAN 范围 | 规格不足时记录差异 |
| 测试仪 / 抓包 | StreamPort.A / StreamPort.B / StreamPort.C | 支持 VLAN、MPLS 报文发送与抓包 |
| 镜像能力 | `monitor session` 支持 NNI 出方向 `tx` 镜像 | DUTA PortA 出方向镜像到 PortB |

## 2. 组网与拓扑

```text
                         +--------+                   +--------+
 StreamPort.A <=> PortD--|        |--PortA <=> PortA--|        |
                         |  DUTA  |                   |  DUTB  |--PortD <=> StreamPort.B
 StreamPort.C <=> PortB--|        |                   |        |
                         +--------+                   +--------+
```

- 拓扑名称 / 来源：`LinkConstraint.two_devices_topo_links_type_3`。
- 拓扑来源 / 端口需求：DUTA 至少 3 个接口（`<PortA>`、`<PortB>`、`<PortD>`），DUTB 至少 2 个（`<PortA>`、`<PortD>`）。

| 设备 | 协议角色 | 接口 | 地址 / ID | 优先级 / 开销 | 连接对端 |
| --- | --- | --- | --- | --- | --- |
| DUTA | MPLS PE / VPLS 或 VPWS 端点 | PortA | 见 4.1 | - | DUTB PortA |
| DUTA | 镜像目的口 | PortB | - | - | StreamPort.C |
| DUTA | AC 接入 | PortD | - | - | StreamPort.A |
| DUTB | MPLS PE / VPLS 或 VPWS 端点 | PortA | 见 4.1 | - | DUTA PortA |
| DUTB | AC 接入 | PortD | - | - | StreamPort.B |
| StreamPort.A / B / C | 测试仪 | - | - | - | 按第 2 章连线 |

## 3. 预置条件

### 3.1 协议基线参数

| 参数 | 取值 | 说明 |
| --- | --- | --- |
| Router ID | 11.11.1.1 / 11.11.4.4 | LDP 邻居 |
| LDP | `targeted-peer` | 建立远端 LDP 会话 |
| RIP | 11.11.0.0/16 | 承载 loopback 路由 |
| VPLS 实例 | v1 / VC ID 100 | tagged PW，携带 control-word |
| 用户 VLAN | 100 / 200 / 300 | 三条 AC 映射 |
| Stacking VLAN | 400 / 400 / 500 | 100、200 复用 400；300 使用 500 |

### 3.2 初始状态

- DUTA / DUTB 接口处于二层或三层默认态；VLAN、VPLS、VPWS、raw vlan group、LDP、RIP、loopback 均为空。
- 测试仪端口已连接并可用；收发端口与第 2 章一致。
- DUTA PortB 未配置镜像目的口，设备无 `monitor session 1` 残留。
- 现场保留：默认清理；保留位置：无。
- 需要预先存在的配置：无。

### 3.3 流量参数

| 参数 | 取值 | 说明 |
| --- | --- | --- |
| 流量发送方式 | 测试仪 | 使用 StreamPort 发送与抓包 |
| 发送 / 接收端口 | StreamPort.A -> DUTA AC；StreamPort.C 抓 NNI tx 镜像；StreamPort.B 收对端出口 | 对应第 2 章拓扑 |
| 报文特征 | 以太网 + VLAN 100/200/300/600 + IPv4 1.1.1.1/2.2.2.2 | 用于匹配的关键字段 |
| 发送模式 | 定量发送 | 每个流 10 个报文 |
| 发送数量 / 时长 | 每流 10 个报文 | 约 1 秒内完成 |
| 接收判定方式 | 抓包匹配 VLAN / MPLS 层 | 统计匹配流，排除背景报文 |
| 丢包数 / 时延判据 | 三个用户 VLAN 双向各命中 10 个；镜像均带 4B 控制字；VLAN 600 命中 0 个 | 命中数为 10，反向或范围外为 0 |
| 控制报文处理 | 仅统计匹配流 | 协议报文不计入判定 |

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
interface <PortA>
no switchport
label-switching
ip address 11.11.9.1/24
enable-ldp
exit
interface <PortD>
switchport mode trunk
mpls-vpls v1 vlan 100 stacking-vlan 400
mpls-vpls v1 vlan 200 stacking-vlan 400
mpls-vpls v1 vlan 300 stacking-vlan 500
exit
interface loopback0
ip address 11.11.1.1/32
exit
mpls vpls v1 100
vpls-peer 11.11.4.4 tagged control-word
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

DUTB：与 DUTA 对称配置，地址分别为 `11.11.9.2/24`、`11.11.4.4/32`，
三条 AC 配置相同，`vpls-peer 11.11.1.1 tagged control-word`。

镜像配置（DUTA）：

```text
configure terminal
monitor session 1 destination interface <PortB>
monitor session 1 source interface <PortA> tx
end
```

### 4.2 基线检查与执行顺序

| 顺序 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 1 | 基线检查 | `show running-config`；`show ldp session` | 无本用例残留，邻居为初始状态 |
| 2 | 配置生效 | 按 4.1 下发 | 命令均被接受，无 `% Invalid input` |
| 3 | 等待收敛 | 按 4.3 执行 | 4.3 中的邻居、VPLS 或 VC 条件满足 |
| 4 | 触发 / 流量发送 | 按 4.3 执行 | 配置完成，或测试仪发送完成 |
| 5 | 观测 / 判定 | 按 4.5 与 4.6 执行 | 配置、状态和转发符合预期 |
| 6 | 清理 | 按第 5 章执行 | 无本用例残留 |

### 4.3 触发与流量发送

- 等待 DUTA / DUTB 的 LDP 会话为 `OPERATIONAL`，且 `show mpls vpls detail` 的 C-Word 列为 `Enable`。
- 在 DUTA 配置 `monitor session 1`，将 `<PortA>` 出方向镜像到 `<PortB>`。
- 分别以 VLAN 100、200、300 从 StreamPort.A 发送 10 个报文。
- 分别以 VLAN 100、200、300 从 StreamPort.B 发送 10 个报文。
- 从 StreamPort.A 发送未配置 AC 的 VLAN 600 报文 10 个。

### 4.5 观测面

| 观测面 | 命令 / 方法 | 判定 |
| --- | --- | --- |
| 协议状态面 | `show ldp session`、`show ldp vpls` | 邻居 `OPERATIONAL`，VPLS `Up` |
| 表项 / 配置面 | `show running-config interface <PortD>` | 包含 stacking VLAN AC 配置 |
| 转发面 | StreamPort.A / B / C 抓包 | 命中数与 VLAN / MPLS 字段符合 4.6 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无 AC、VPLS、VPWS、raw vlan group、LDP、RIP、loopback、镜像残留 |

补充观测：

- DUTA/DUTB：`show running-config interface <PortD>` 同时包含
  `mpls-vpls v1 vlan 100 stacking-vlan 400`、
  `mpls-vpls v1 vlan 200 stacking-vlan 400`、
  `mpls-vpls v1 vlan 300 stacking-vlan 500`。
- 用户 VLAN 100、200、300 正向各发送 10 个报文：
  - StreamPort.C（DUTA NNI 镜像）各收到 10 个 PW 报文，MPLS 栈底之后带 4B 控制字，
    再为对应 stacking VLAN（100/200 为 400，300 为 500）+ 用户 VLAN；
  - StreamPort.B 各收到 10 个对应用户 VLAN 报文，且仅 1 层 VLAN。
- 用户 VLAN 100、200、300 反向各发送 10 个报文，StreamPort.A 各收到 10 个对应
  用户 VLAN 报文。
- StreamPort.A 发送未配置 AC 的 VLAN 600 报文 10 个，StreamPort.B 收到 0 个。

### 4.6 判定标准

- 配置命令均被接受，`show mpls vpls detail` 的 C-Word 列为 `Enable`。
- 镜像报文在 MPLS 栈底后携带控制字，且 stacking VLAN 映射正确（400/400/500）。
- 多用户 VLAN 双向转发均无丢包，未配置 AC 的 VLAN 600 不转发。
- 清理后无 AC、VPLS、LDP、RIP、loopback、镜像会话残留。
- 全部必检项满足且清理成功：结论为 `Pass`。
- 任一必检项不满足或清理失败：结论为 `Fail`。
- 环境、能力或测试仪不足：结论为 `Blocked`，记录缺失项。

## 5. 清理与恢复

DUTA：

```text
configure terminal
no monitor session 1
interface <PortA>
switchport
disable-ldp
exit
interface <PortD>
no mpls-vpls v1 vlan 100 stacking-vlan 400
no mpls-vpls v1 vlan 200 stacking-vlan 400
no mpls-vpls v1 vlan 300 stacking-vlan 500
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
interface <PortA>
switchport
disable-ldp
exit
interface <PortD>
no mpls-vpls v1 vlan 100 stacking-vlan 400
no mpls-vpls v1 vlan 200 stacking-vlan 400
no mpls-vpls v1 vlan 300 stacking-vlan 500
switchport mode access
exit
no interface loopback 0
no mpls vpls v1
no router rip
no router ldp
end
```

清理后检查：

```text
show running-config | include mpls-vpls
show running-config | include mpls-l2-circuit
show running-config | include raw vlan
show running-config | include monitor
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
| 3 | 统计 / 抓包限制 | 抓包按 VLAN / MPLS 层匹配；镜像仅关注 NNI `tx` 方向 |
| 4 | 已知问题 | 无 |
| 5 | 异常处理 | 用例失败时保存回显、抓包文件和日志，并记录失败步骤 |
| 6 | 清理要求 | 仅删除本用例实际配置，按第 5 章顺序执行 |

补充说明：

- 同一 AC 接口可配置多个用户 VLAN，stacking VLAN 允许复用。
- `control-word` 使 PW 在 MPLS 栈底之后额外携带 4B 控制字，再封装内层以太网帧。
- 抓包解码通过“MPLS 栈底后 4B 是否为 0 且后续 EtherType 已知”识别控制字，因此用例刻意选择首字节为 `0x00`、第二个字节非 0 的用户 MAC，避免误判。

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
| `0120` | `Pass` | 配置、状态、转发与清理均符合预期 | 自动化执行日志 |
