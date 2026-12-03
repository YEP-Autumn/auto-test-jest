# 仅 link 保护时主下一跳设备整体下线，LFA 备份路径失效并记录流量丢包时间

> 本文依据 `docs/spec/test-case-template.md` 编写；文档中的子用例与用例编号一一对应。
> 自动化实现：`0290-IP_ROUTE-OSPF_LFA.test.ts`（可选，手工执行时省略）

## 1. 基本信息

- 用例编号：`0290`
- 用例标题：仅 link 保护时主下一跳设备整体下线，LFA 备份路径失效并记录流量丢包时间
- 所属特性 / 分组：`05-IP_ROUTE` / `OSPF配置` / `OSPF LFA`
- 级别 / 类型：P1 / 性能
- 执行方式：自动化工具 / 手工 + 测试仪
- 预估耗时：约 5 分钟
- 关联：`test/feature/05-IP_ROUTE/03-ospf/02-ospf_lfa/`；设计模板见 [test-case-template.md](../../../../../spec/test-case-template.md)

### 1.1 标准依据

| 标准 / RFC | 条款                        | 本用例验证的要求                                   |
| ---------- | --------------------------- | -------------------------------------------------- |
| RFC 2328   | Hello、邻居状态机、LSA、SPF | 节点下线后的邻居拆除、LSA 更新和路由重收敛         |
| RFC 5286   | 1、2、3                     | LFA 无环条件、链路保护与节点保护的区别             |
| RFC 6571   | LFA 适用性                  | 备份路径经过主下一跳节点时，LFA 只能提供 link 保护 |
| RFC 5880   | BFD 基础协议                | BFD 会话建立与快速故障检测                         |
| RFC 5881   | BFD 单跳 IPv4               | OSPF 点对点接口上的单跳 BFD 检测                   |

### 1.2 能力前提

| 项              | 要求                                                  | 说明                                                         |
| --------------- | ----------------------------------------------------- | ------------------------------------------------------------ |
| 设备能力 / 版本 | 按实际执行环境填写                                    | 以 CLI 是否接受命令为准                                      |
| 端口形态        | 5 台 DUT，A~E                                         | DUTA 需要 4 个三层接口，DUTB/DUTC 各 3 个，DUTD/DUTE 各 2 个 |
| 测试仪          | 支持按 1ms 间隔逐包发送和收包统计                     | 至少两个逻辑端口；按 IPv4 五元组匹配                         |
| BFD             | 支持 `ip ospf bfd` 和 `bfd interval`                  | 所有 OSPF 三层接口启用单跳 BFD，检测约 9ms                   |
| 软件版本        | `show ip ospf fast-reroute per-prefix` 输出 `Type` 列 | 无 `Type` 列时标记 `Blocked`                                 |
| 软件版本        | `show ip route` 输出 `repair path`                    | 无该回显时标记 `Blocked`                                     |

## 2. 组网与拓扑

```text
                             +--------+                   +--------+
    +------------ <=> PortC--|  DUTB  |--PortB <=> PortA--|  DUTC  |--PortC <=> StreamPort.B
    |                        +---+----+                   +---+----+
    |                            |                            |
    |                          PortA                        PortB
    |                            |                            |
  PortB                        PortA                        PortB
    |                            |                            |
+---+----+                   +---+----+                   +---+----+
|  DUTD  |--PortA <=> PortB--|  DUTA  |--PortC <=> PortA--|  DUTE  |
+--------+                   +---+----+                   +--------+
                                 |
                               PortD <=> StreamPort.A
```

拓扑名称 / 来源：`five_devices_topo_links_type_4`（内置拓扑，在 `five_devices_topo_links_type_3` 基础上增加两个测试仪端口）。

| 链路                    | 网段            | 端点地址                                                             | 出方向开销   |
| ----------------------- | --------------- | -------------------------------------------------------------------- | ------------ |
| 逻辑端口 A ↔ DUTA PortD | 198.51.100.0/24 | A 侧 198.51.100.1，测试仪 198.51.100.2                               | —            |
| A-B 主链路              | 10.0.12.0/24    | A=10.0.12.1，B=10.0.12.2                                             | A 1，B 1     |
| B-C                     | 10.0.23.0/24    | B=10.0.23.1，C=10.0.23.2                                             | B 1，C 1     |
| A-D                     | 10.0.14.0/24    | A=10.0.14.1，D=10.0.14.2                                             | A 10，D 10   |
| D-B                     | 10.0.24.0/24    | D=10.0.24.1，B=10.0.24.2                                             | D 10，B 10   |
| A-E                     | 10.0.15.0/24    | A=10.0.15.1，E=10.0.15.2                                             | A 10，E 10   |
| E-C                     | 10.0.35.0/24    | E=10.0.35.1，C=10.0.35.2                                             | E 100，C 100 |
| DUTC PortC ↔ 逻辑端口 B | 203.0.113.0/24  | C 侧 203.0.113.1，测试仪 203.0.113.2                                 | —            |
| Loopback0               | 主机路由        | A=1.1.1.1/32，B=2.2.2.2/32，C=3.3.3.3/32，D=4.4.4.4/32，E=5.5.5.5/32 | 1            |

目的前缀 `3.3.3.3/32` 的路径与 LFA 条件：

- 主路径 A-B-C，开销 `1 + 1 = 2`，主下一跳为 B。
- D 的候选备份路径 A-D-B-C，开销 `10 + 10 + 1 = 21`。
  - `D(D,C) = 11`，`D(D,A) = 10`，`D(A,C) = 2`，`11 < 10 + 2 = 12`，D 是合法 LFA。
  - 但 D 到 C 的路径仍然经过主下一跳节点 B，因此只能提供 **link** 保护。
- E 的候选路径 A-E-C，开销 `10 + 100 = 110`。
  - `D(E,C) = 100`，`D(E,A) = 10`，`D(A,C) = 2`，`100 < 10 + 2 = 12` 不成立，E 不是合法 LFA。
  - 因此故障前 A 只安装 D 作为备份下一跳；E 只能在 B 下线后由 OSPF 重新收敛使用。

本用例的关键点：link 保护的备份路径经过主下一跳节点 B。只关闭 A-B 链路时 D 可以修复；B 设备整体下线时 D 到 C 的路径也被破坏，LFA 不再有效，必须等待 OSPF 重收敛到 A-E-C。

## 3. 预置条件

### 3.1 协议基线参数

| 参数         | 取值                                        | 说明                                                   |
| ------------ | ------------------------------------------- | ------------------------------------------------------ |
| OSPF 进程    | 0（`router ospf`）                          | 同一 VRF 仅支持一个进程                                |
| Area         | 0                                           | 全部链路和 Loopback 均在 Area 0                        |
| Network Type | point-to-point                              | 全部互联接口                                           |
| Router ID    | A=1.1.1.1 ～ E=5.5.5.5                      | 与 Loopback0 一致                                      |
| Hello / Dead | 10s / 40s                                   | 设备默认值                                             |
| LFA          | `fast-reroute per-prefix enable`            | A~E 全部使能                                           |
| BFD          | `ip ospf bfd`                               | 所有 OSPF 三层接口使能，A 不依赖 SDN 拓扑传播链路 down |
| BFD 检测     | `bfd interval mintx 3 minrx 3 multiplier 3` | 收发包间隔 3ms，检测倍数 3，故障检测约 9ms             |

### 3.2 初始状态

- 接口处于默认二层状态；OSPF 进程、Loopback、L3 地址、接口开销、静态 ARP 和 LFA 配置为空。
- 组网环境已按第 2 章建立并启用对应链路，5 台 DUT 的 OSPF 邻居可达。
- DUTC 配置静态 ARP `203.0.113.2 -> 0002.0002.0002`，用于把流量送到测试仪。
- 现场保留：默认清理。

### 3.3 流量参数

| 参数        | 取值                                                  | 说明                                           |
| ----------- | ----------------------------------------------------- | ---------------------------------------------- |
| 发送端口    | 逻辑端口 A                                            | 接入 DUTA PortD，源地址 198.51.100.2           |
| 接收端口    | 逻辑端口 B                                            | 从 DUTC PortC 收包，目的地址 203.0.113.2       |
| 报文        | IPv4/UDP，198.51.100.2 → 203.0.113.2，UDP 1234 → 5678 | 目的地址属于受保护前缀 `203.0.113.0/24`        |
| 发送模式    | Burst，每 burst 1 帧，burst 间隔 1ms                  | burst 内按 1000 帧/秒发送，等效 1 包/ms        |
| 周期 1 数量 | 6000 个                                               | 链路故障基线，要求丢包少于 50 个               |
| 周期 2 数量 | 12000 个                                              | 节点故障测量，要求 7.5s 内恢复并记录实际丢包数 |
| 故障注入点  | 发流开始后约 4s                                       | 前 4s 为正常转发，后段覆盖故障和恢复           |
| 接收判定    | 逻辑端口 B 抓包，按 IPv4 五元组匹配                   | 周期 1 接收数 > 5950；周期 2 接收数 > 4500     |

## 4. 测试步骤与预期结果

### 4.1 配置

> BFD 公共配置：A~E 的每个 OSPF 三层接口在 `ip ospf network point-to-point` 之后增加以下两行；下文各 DUT 的配置块为简洁起见不再重复列出。
>
> ```text
> bfd interval mintx 3 minrx 3 multiplier 3
> ip ospf bfd
> ```

DUTA：

```text
configure terminal
interface <PortA>
no switchport
no shutdown
ip address 10.0.12.1/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface <PortB>
no switchport
no shutdown
ip address 10.0.14.1/24
ip ospf network point-to-point
ip ospf cost 10
exit
interface <PortC>
no switchport
no shutdown
ip address 10.0.15.1/24
ip ospf network point-to-point
ip ospf cost 10
exit
interface <PortD>
no switchport
no shutdown
ip address 198.51.100.1/24
exit
interface loopback0
ip address 1.1.1.1/32
no shutdown
exit
router ospf
router-id 1.1.1.1
network 10.0.12.0/24 area 0
network 10.0.14.0/24 area 0
network 10.0.15.0/24 area 0
network 1.1.1.1/32 area 0
fast-reroute per-prefix enable
exit
end
```

DUTB：

```text
configure terminal
interface <PortA>
no switchport
no shutdown
ip address 10.0.12.2/24
ip ospf network point-to-point
exit
interface <PortB>
no switchport
no shutdown
ip address 10.0.23.1/24
ip ospf network point-to-point
ip ospf cost 1
exit
interface <PortC>
no switchport
no shutdown
ip address 10.0.24.2/24
ip ospf network point-to-point
ip ospf cost 10
exit
interface loopback0
ip address 2.2.2.2/32
no shutdown
exit
router ospf
router-id 2.2.2.2
network 10.0.12.0/24 area 0
network 10.0.23.0/24 area 0
network 10.0.24.0/24 area 0
network 2.2.2.2/32 area 0
fast-reroute per-prefix enable
exit
end
```

DUTC：

```text
configure terminal
interface <PortA>
no switchport
no shutdown
ip address 10.0.23.2/24
ip ospf network point-to-point
exit
interface <PortB>
no switchport
no shutdown
ip address 10.0.35.2/24
ip ospf network point-to-point
ip ospf cost 100
exit
interface <PortC>
no switchport
no shutdown
ip address 203.0.113.1/24
exit
interface loopback0
ip address 3.3.3.3/32
no shutdown
exit
arp 203.0.113.2 0002.0002.0002
router ospf
router-id 3.3.3.3
network 10.0.23.0/24 area 0
network 10.0.35.0/24 area 0
network 203.0.113.0/24 area 0
network 3.3.3.3/32 area 0
fast-reroute per-prefix enable
exit
end
```

DUTD：

```text
configure terminal
interface <PortA>
no switchport
no shutdown
ip address 10.0.14.2/24
ip ospf network point-to-point
ip ospf cost 10
exit
interface <PortB>
no switchport
no shutdown
ip address 10.0.24.1/24
ip ospf network point-to-point
ip ospf cost 10
exit
interface loopback0
ip address 4.4.4.4/32
no shutdown
exit
router ospf
router-id 4.4.4.4
network 10.0.14.0/24 area 0
network 10.0.24.0/24 area 0
network 4.4.4.4/32 area 0
fast-reroute per-prefix enable
exit
end
```

DUTE：

```text
configure terminal
interface <PortA>
no switchport
no shutdown
ip address 10.0.15.2/24
ip ospf network point-to-point
ip ospf cost 10
exit
interface <PortB>
no switchport
no shutdown
ip address 10.0.35.1/24
ip ospf network point-to-point
ip ospf cost 100
exit
interface loopback0
ip address 5.5.5.5/32
no shutdown
exit
router ospf
router-id 5.5.5.5
network 10.0.15.0/24 area 0
network 10.0.35.0/24 area 0
network 5.5.5.5/32 area 0
fast-reroute per-prefix enable
exit
end
```

### 4.2 基线检查与执行顺序

| 顺序 | 动作                      | 命令 / 触发方式                                   | 预期                                              |
| ---- | ------------------------- | ------------------------------------------------- | ------------------------------------------------- |
| 1    | 邻居基线                  | `show ip ospf neighbor`                           | A~E 邻居均为 `Full`                               |
| 2    | BFD 会话基线              | `show bfd session detail`                         | A/B 各 3 条单跳 BFD 会话均为 `Session State : Up` |
| 3    | 主路径基线                | `show ip route 203.0.113.2`                       | 下一跳为 `10.0.12.2`                              |
| 4    | LFA 保护基线              | `show ip ospf fast-reroute per-prefix`            | `3.3.3.3/32` 为 `link 2.2.2.2 10.0.14.2`          |
| 5    | 确认 E 未被选为 LFA       | `show ip ospf fast-reroute per-prefix`            | 目标前缀不再同时出现 `10.0.15.2` 作为备份下一跳   |
| 6    | RIB repair path 基线      | `show ip route 3.3.3.3`                           | 主下一跳 `10.0.12.2`，`repair path: 10.0.14.2`    |
| 7    | 连通性基线                | `ping 3.3.3.3`                                    | `0% packet loss`                                  |
| 8    | 周期 1：B 侧 A-B 链路故障 | 见 4.3                                            | BFD 约 9ms 检测，LFA 经 A-D-B-C，丢包少于 50 个   |
| 9    | 恢复 A-B 链路             | B 的 `<PortA>` 执行 `no shutdown`                 | 路由和 LFA 回到基线                               |
| 10   | 周期 2：B 设备整体下线    | 见 4.3                                            | BFD 快速检测，原 link 保护失效，重收敛到 A-E-C    |
| 11   | 恢复 B 设备               | B 的 `<PortA>/<PortB>/<PortC>` 执行 `no shutdown` | 邻居、主路径和 link 保护回到基线                  |

### 4.3 触发与流量发送

#### 周期 1：只关闭 B 的 PortA（A-B 链路），验证 link 保护可用

1. 在逻辑端口 B 启动抓包。
2. 逻辑端口 A 以 1 包/ms 发送 6000 个 IPv4/UDP 报文，发送不等待完成。
3. 发流开始约 4s 后，在 DUTB 上关闭 `<PortA>`。
4. 等待 A 上的 A-B BFD 会话中断、邻居拆除，A 到 `203.0.113.2` 的下一跳切换到 `10.0.14.2`（A-D-B-C）。
5. 等待剩余报文发送完成，停止发送并停止抓包。
6. 统计逻辑端口 B 的匹配报文数。

| 触发 / 观测项     | 操作或方法                       | 预期                                  |
| ----------------- | -------------------------------- | ------------------------------------- |
| A-B 链路故障      | DUTB `<PortA>` 执行 `shutdown`   | BFD 约 9ms 检测，A-B 邻居拆除         |
| 切换后下一跳      | `show ip route 203.0.113.2`      | `10.0.14.2, via`                      |
| 连通性            | `ping 3.3.3.3`                   | `0% packet loss`                      |
| 发送报文数        | 逻辑端口 A 发送统计              | 6000 个                               |
| 接收匹配报文数    | 逻辑端口 B 抓包统计              | 大于 5950 个                          |
| 丢包数 / 中断时间 | `6000 - 接收数`，按 1 包/ms 折算 | 小于 50 个，即小于 50ms（实测约 9ms） |

#### 周期 2：同时关闭 B 的全部三层接口，模拟设备整体下线

1. 在逻辑端口 B 重新启动抓包。
2. 逻辑端口 A 以 1 包/ms 发送 12000 个 IPv4/UDP 报文（约 12s），发送不等待完成。
3. 发流开始约 4s 后，在 DUTB 上同时关闭 `<PortA>`、`<PortB>`、`<PortC>`。
4. 等待 A 上的 B 邻居消失，并确认原 `3.3.3.3/32 link 2.2.2.2 10.0.14.2` 明细被撤销。
5. 等待 A 到 `3.3.3.3` 和 `203.0.113.2` 的下一跳切换为 E 的 `10.0.15.2`（A-E-C）。
6. 等待剩余报文发送完成，停止发送并停止抓包。
7. 统计逻辑端口 B 的匹配报文数，按 1 包/ms 折算中断时间并记录。

| 触发 / 观测项  | 操作或方法                                           | 预期                                                                 |
| -------------- | ---------------------------------------------------- | -------------------------------------------------------------------- |
| B 设备下线     | DUTB 三个三层接口全部 `shutdown`                     | BFD 约 9ms 检测到 A-B、B-C、D-B 同时中断                             |
| 邻居状态       | `show ip ospf neighbor`                              | A 上不再出现 `10.0.12.2`                                             |
| 原 LFA 明细    | `show ip ospf fast-reroute per-prefix`               | 原 `link 2.2.2.2 10.0.14.2` 条目被撤销                               |
| 重收敛后下一跳 | `show ip route 3.3.3.3`、`show ip route 203.0.113.2` | `10.0.15.2, via`（A-E-C）                                            |
| 连通性         | `ping 3.3.3.3`                                       | `0% packet loss`                                                     |
| 发送报文数     | 逻辑端口 A 发送统计                                  | 12000 个（约 12s）                                                   |
| 接收匹配报文数 | 逻辑端口 B 抓包统计                                  | 大于 4500 个（7.5s 内恢复）                                          |
| 实际丢包时间   | `12000 - 接收数`，按 1 包/ms 折算                    | 记录实际毫秒数；BFD 只缩短检测，LSA 撤销/重收敛仍需数秒，实测约 5.9s |

### 4.4 恢复

| 恢复动作      | 命令                                              | 预期                                                  |
| ------------- | ------------------------------------------------- | ----------------------------------------------------- |
| 恢复 A-B 链路 | DUTB `<PortA>` 执行 `no shutdown`                 | 下一跳回到 `10.0.12.2`，LFA 回到 `link ... 10.0.14.2` |
| 恢复 B 设备   | DUTB `<PortA>/<PortB>/<PortC>` 执行 `no shutdown` | A 与 B 邻居重新 `Full`，BFD 会话恢复                  |
| 恢复后主路径  | `show ip route 203.0.113.2`                       | 下一跳回到 `10.0.12.2`                                |
| 恢复后 LFA    | `show ip ospf fast-reroute per-prefix`            | `3.3.3.3/32` 回到 `link 2.2.2.2 10.0.14.2`            |
| 恢复后连通性  | `ping 3.3.3.3`                                    | `0% packet loss`                                      |

### 4.5 观测面

| 观测面              | 命令 / 方法                                          | 判定                                                              |
| ------------------- | ---------------------------------------------------- | ----------------------------------------------------------------- |
| 协议状态面          | `show ip ospf neighbor`                              | 基线全 `Full`；B 下线后 A-B 邻居消失；恢复后重新 `Full`           |
| BFD 会话面          | `show bfd session detail`                            | 基线 A/B 各 3 条会话 `Up`；B 下线后 A-B 会话中断；恢复后重新 `Up` |
| LFA 明细面          | `show ip ospf fast-reroute per-prefix`               | 基线为 `link 2.2.2.2 10.0.14.2`；B 下线后该条目撤销               |
| 表项面（OSPF 路由） | `show ip ospf route`                                 | 基线存在 `3.3.3.3/32`，主路径经 B                                 |
| 表项面（RIB）       | `show ip route 3.3.3.3`、`show ip route 203.0.113.2` | 基线 `10.0.12.2`；B 下线后 `10.0.15.2`；恢复后回到 `10.0.12.2`    |
| 转发面              | 逻辑端口 B 抓包统计、`ping 3.3.3.3`                  | 周期 1 丢包 <50 个；周期 2 7.5s 内恢复；恢复后 ping 0%            |
| 恢复 / 资源面       | 恢复后再次查询邻居、BFD、路由和 LFA 明细             | 邻居 `Full`，BFD `Up`，主路径和 `repair path` 回到基线            |

### 4.6 判定标准

- 基线：A~E 邻居 `Full`；A/B 各 3 条 BFD 会话 `Up`；`show ip route 203.0.113.2` 下一跳为 `10.0.12.2`；`3.3.3.3/32` 的 LFA 为 `link 2.2.2.2 10.0.14.2`；`show ip route 3.3.3.3` 的 `repair path` 为 `10.0.14.2`；`ping 3.3.3.3` 丢包率为 0%。
- 周期 1：DUTB 关闭 `<PortA>` 后，BFD 约 9ms 检测中断，`203.0.113.2` 下一跳为 `10.0.14.2`，`ping 3.3.3.3` 为 0%；发送 6000 个，接收匹配大于 5950 个，丢包小于 50 个（实测约 9ms）。
- 周期 2：DUTB 三个三层接口全部 `shutdown` 后，BFD 快速检测，A 上 B 邻居消失，原 link 保护明细被撤销，`3.3.3.3` 和 `203.0.113.2` 下一跳变为 `10.0.15.2`，`ping 3.3.3.3` 为 0%；发送 12000 个，接收匹配大于 4500 个（7.5s 内恢复）。实际丢包数按 1 包/ms 折算为中断毫秒数，写入执行记录。
- 恢复：B 的 PortA 和全部接口恢复后，邻居重新 `Full`，BFD 会话恢复，主路径回到 `10.0.12.2`，LFA 回到 `link 2.2.2.2 10.0.14.2`，`ping 3.3.3.3` 为 0%。
- `Pass`：上述必检项全部满足，且第 5 章清理检查通过。
- `Fail`：基线 LFA 类型不是 `link`、BFD 会话未 Up、周期 1 丢包不小于 50、周期 2 未在 7.5s 内恢复、B 下线后仍保留原 link 保护明细、恢复后主路径或 LFA 未回切，或清理失败。
- `Blocked`：设备不支持 LFA/BFD、无 `Type` 列或 `repair path` 回显、组网环境无法建立五设备链路，或测试仪无法达到 1 包/ms。

## 5. 清理与恢复

先确保所有被 `shutdown` 的接口恢复 `no shutdown`，再删除 OSPF 进程、接口地址和 Loopback。仅对实际配置过 `ip ospf cost` 的接口执行 `no ip ospf cost`。

DUTA：

```text
configure terminal
no router ospf
interface <PortA>
no shutdown
no ip ospf cost
no ip ospf network
no ip address
switchport
exit
interface <PortB>
no shutdown
no ip ospf cost
no ip ospf network
no ip address
switchport
exit
interface <PortC>
no shutdown
no ip ospf cost
no ip ospf network
no ip address
switchport
exit
interface <PortD>
no shutdown
no ip address
switchport
exit
no interface loopback0
end
```

DUTB：

```text
configure terminal
no router ospf
interface <PortA>
no shutdown
no ip ospf network
no ip address
switchport
exit
interface <PortB>
no shutdown
no ip ospf cost
no ip ospf network
no ip address
switchport
exit
interface <PortC>
no shutdown
no ip ospf cost
no ip ospf network
no ip address
switchport
exit
no interface loopback0
end
```

DUTC：

```text
configure terminal
no router ospf
interface <PortA>
no shutdown
no ip ospf network
no ip address
switchport
exit
interface <PortB>
no shutdown
no ip ospf cost
no ip ospf network
no ip address
switchport
exit
interface <PortC>
no shutdown
no ip address
switchport
exit
no arp 203.0.113.2
no interface loopback0
end
```

DUTD：

```text
configure terminal
no router ospf
interface <PortA>
no shutdown
no ip ospf cost
no ip ospf network
no ip address
switchport
exit
interface <PortB>
no shutdown
no ip ospf cost
no ip ospf network
no ip address
switchport
exit
no interface loopback0
end
```

DUTE：

```text
configure terminal
no router ospf
interface <PortA>
no shutdown
no ip ospf cost
no ip ospf network
no ip address
switchport
exit
interface <PortB>
no shutdown
no ip ospf cost
no ip ospf network
no ip address
switchport
exit
no interface loopback0
end
```

清理后检查：

```text
show running-config | include router ospf
show running-config | include fast-reroute
show running-config | include ip ospf cost
show running-config | include arp 203.0.113.2
show ip ospf processes-count
show ip ospf neighbor
```

## 6. 备注 / 标准裁剪

| #   | 项                | 说明                                                                                                                                                       |
| --- | ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | link 与 node 保护 | D 的备份路径 `A-D-B-C` 经过主下一跳节点 B，只能提供 link 保护；只有绕开 B 的路径才是 link+node 保护                                                        |
| 2   | 为什么 E 不是 LFA | `D(E,C)=100`，`D(E,A)+D(A,C)=12`，不满足 RFC 5286 不等式，故 E 在故障前不能作为备份下一跳                                                                  |
| 3   | 周期 1 的作用     | 先证明拓扑和 LFA 配置确实能在纯链路故障下完成 <50ms 切换，排除“拓扑本身没有 LFA”导致的误判                                                                 |
| 4   | 周期 2 的测量     | B 设备整体下线后，link 保护路径同时失效，只能依赖 OSPF 重收敛；1 包/ms 时丢包数即约等于中断毫秒数                                                          |
| 5   | 为什么用 BFD      | 当 B 侧接口 `shutdown` 无法立即让 A 侧链路 down 时（例如中间存在 SDN/交换矩阵），A 需要 BFD 才能快速感知 B 失效，避免把 40s Dead 定时器误当成 LFA 切换时间 |
| 6   | 为什么仍约 6s     | BFD 只负责快速检测；B 的 OSPF LSA 撤销、邻居拆除和 A 重收敛到 A-E-C 仍需数秒，实测周期 2 丢包约 5.9s                                                       |
| 7   | 故障注入位置      | 两个周期的 `shutdown` 都只在 B 上执行，保证 A 侧检测方式一致，避免周期 1 由 A 本地链路 down 引入额外差异                                                   |
| 8   | 拓扑说明          | 在五设备拓扑基础上为 DUTA/DUTC 增加测试仪接入端口，不改变 DUT 间链路                                                                                       |
| 9   | 版本差异          | `Type` 列、`repair path` 或 BFD 命令不可用时标记 `Blocked`                                                                                                 |

## 7. 执行与结果记录

| 项                | 内容                                                                                                                                                                                                                                                                                                                                                                                   |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 执行时间 / 执行人 | 2026-12-01 / 测试人员                                                                                                                                                                                                                                                                                                                                                                  |
| 结论              | `Pass`                                                                                                                                                                                                                                                                                                                                                                                 |
| 实际观测          | 基线 A/B 各 3 条 BFD 会话 `Up`，LFA 为 `3.3.3.3/32 link 2.2.2.2 10.0.14.2`，主路径 `10.0.12.2`，`repair path` 为 `10.0.14.2`。周期 1 在 B 上关闭 PortA，接收 5991/6000，丢包 9 个（约 9ms）。周期 2 在 B 上关闭全部三层接口，接收 6114/12000，丢包 5886 个（约 5.9s）；BFD 约 9ms 检测，剩余时间用于 LSA 撤销和重收敛到 `10.0.15.2`。恢复后邻居、BFD、主路径和 link 保护明细回到基线。 |
| 证据              | 执行日志 / 抓包文件（现场留存）                                                                                                                                                                                                                                                                                                                                                        |
| 关联缺陷 / 需求   | 无                                                                                                                                                                                                                                                                                                                                                                                     |

逐条结果（与用例编号一一对应）：

| 用例编号 | 结论   | 实际观测                                                           | 证据                            |
| -------- | ------ | ------------------------------------------------------------------ | ------------------------------- |
| `0290`   | `Pass` | 周期 1 丢包约 9ms；周期 2 丢包约 5.9s，7.5s 内恢复，恢复后基线正常 | 执行日志 / 抓包文件（现场留存） |
