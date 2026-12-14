# 6 设备双 ECMP 主路径下，每个成员分别使用独立的第三方 LFA 备份路径

## 1. 基本信息

- 用例编号：`0200`
- 用例标题：6 设备双 ECMP 主路径下，每个成员分别使用独立的第三方 LFA 备份路径
- 所属特性 / 分组：`05-IP_ROUTE` / `OSPF配置` / `OSPF LFA`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 按实际执行环境填写；DUT 数量：6 台；拓扑后端：能建立六设备双主路径 + 双备份路径拓扑；测试仪：支持 burst 发送、UDP 源端口修改与抓包计数 |
| 软件版本 | 支持 `fast-reroute per-prefix` 与 candidate disable |
| License | 无 |
| 端口数量 | DUTA 5 口；DUTB/DUTC/DUTD 各 3 口以内；DUTE/DUTF 各 3 口以内 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
                                 StreamPort.A
                                       |
                                     PortE
                                       |
+--------------------------------------+--------------------------------------+
|                                    DUTA                                     |
+-----+---------------------+------------------+-----------------------+------+
      |                     |                  |                       |
    PortC                 PortA              PortB                   PortD
      |                     |                  |                       |
    PortA                 PortA              PortA                   PortA
      |                     |                  |                       |
+-----+------+        +-----+------+     +-----+------+          +-----+------+
|    DUTD    |        |    DUTB    |     |    DUTC    |          |    DUTE    |
+-----+------+        +-+--------+-+     +--+------+--+          +-----+------+
      |                 |        |          |      |                   |
    PortB             PortC    PortB      PortB  PortC               PortB
      |                 |        |          |      |                   |
      +-----------------+        |          |      +-------------------+
                                 |          |
                               PortA      PortB
                                 |          |
                            +----+----------+----+
                            |        DUTF        |
                            +---------+----------+
                                      |
                                    PortC
                                      |
                                StreamPort.B
```

```text
|                                    DUTA                                     |
|    DUTD    |        |    DUTB    |     |    DUTC    |          |    DUTE    |
                            |        DUTF        |
```
| 链路                      | 网段            | 端点地址                                                                           | 开销 |
| ------------------------- | --------------- | ---------------------------------------------------------------------------------- | ---- |
| 逻辑端口 A ↔ DUTA PortE | 198.51.100.0/24 | A 侧 198.51.100.1，测试仪 198.51.100.2                                             | 1    |
| A-B                       | 10.0.12.0/24    | A=10.0.12.1，B=10.0.12.2                                                           | 1    |
| A-C                       | 10.0.13.0/24    | A=10.0.13.1，C=10.0.13.2                                                           | 1    |
| A-D                       | 10.0.14.0/24    | A=10.0.14.1，D=10.0.14.2                                                           | 1    |
| A-E                       | 10.0.15.0/24    | A=10.0.15.1，E=10.0.15.2                                                           | 1    |
| B-F                       | 10.0.26.0/24    | B=10.0.26.1，F=10.0.26.2                                                           | 1    |
| C-F                       | 10.0.36.0/24    | C=10.0.36.1，F=10.0.36.2                                                           | 1    |
| D-B                       | 10.0.24.0/24    | D=10.0.24.1，B=10.0.24.2                                                           | 1    |
| E-C                       | 10.0.35.0/24    | E=10.0.35.1，C=10.0.35.2                                                           | 1    |
| DUTF PortC ↔ 逻辑端口 B | 203.0.113.0/24  | F 侧 203.0.113.1，测试仪 203.0.113.2                                               | 1    |
| Loopback0                 | 主机路由        | A=1.1.1.1/32，B=2.2.2.2/32，C=3.3.3.3/32，D=4.4.4.4/32，E=5.5.5.5/32，F=6.6.6.6/32 | 1    |

| 节点 | 角色                              |
| ---- | --------------------------------- |
| DUTA | 流量入口，LFA 计算点（S）         |
| DUTB | ECMP 主下一跳 1（B 成员）         |
| DUTC | ECMP 主下一跳 2（C 成员）         |
| DUTD | B/C 成员的独立 LFA 备份下一跳     |
| DUTE | B/C 成员的独立 LFA 备份下一跳     |
| DUTF | 目的路由器，发布 `203.0.113.0/24` |

| 设备 | 使用端口                          | 已用 / 可用 |
| ---- | --------------------------------- | ----------- |
| DUTA | PortA、PortB、PortC、PortD、PortE | 5 / 6       |
| DUTB | PortA、PortB、PortC               | 3 / 6       |
| DUTC | PortA、PortB、PortC               | 3 / 6       |
| DUTD | PortA、PortB                      | 2 / 6       |
| DUTE | PortA、PortB                      | 2 / 4       |
| DUTF | PortA、PortB、PortC               | 3 / 4       |

## 3. 预置条件

### 3.1 初始状态

- 初始状态：接口处于默认二层状态；OSPF 进程、Loopback、L3 地址、静态 ARP 和 LFA 配置为空；拓扑后端已建立六设备拓扑及两个测试仪接入链路

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA～DUTF 按第 2 节地址规划配置 OSPF 点对点接口、Loopback、显式 Router ID 和 `fast-reroute per-prefix enable`。DUTA 额外配置测试仪接入口 `198.51.100.1/24`；DUTF 额外配置测试仪出口 `203.0.113.1/24` 和静态 ARP `203.0.113.2 0002.0002.0002`。

所有邻居进入 `Full` 后，在 DUTA 的两个主接口上配置 candidate disable，触发 LFA 重新计算：

```text
configure terminal
interface PortA
ip ospf fast-reroute per-prefix candidate disable
exit
interface PortB
ip ospf fast-reroute per-prefix candidate disable
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 邻居状态 | 邻居状态 | `show ip ospf neighbor` | 六台设备所有直连邻居均为 `Full` |
| ECMP 下一跳 | ECMP 下一跳 | `show ip route 203.0.113.2` | 同时出现 `10.0.12.2, via` 和 `10.0.13.2, via` |
| OSPF 路由 | OSPF 路由 | `show ip ospf route` | `203.0.113.0/24` 同时有 `via 10.0.12.2` 和 `via 10.0.13.2` |
| LFA 明细行 1 | LFA 明细行 1 | `show ip ospf fast-reroute per-prefix` | `203.0.113.0/24`，Primary `2.2.2.2`，Backup 为 `10.0.14.2` 或 `10.0.15.2` |
| LFA 明细行 2 | LFA 明细行 2 | `show ip ospf fast-reroute per-prefix` | `203.0.113.0/24`，Primary `3.3.3.3`，Backup 为 `10.0.14.2` 与 `10.0.15.2` 中与行 1 不同的一个 |
| 互备反向检查 | 互备反向检查 | `show ip ospf fast-reroute per-prefix` | 不出现 `2.2.2.2 -> 10.0.13.2` 或 `3.3.3.3 -> 10.0.12.2` |
| 连通性 | 连通性 | `ping 6.6.6.6` | `0% packet loss` |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |
| 观测 | 观测与判定 | 按 4.4 执行 | 见 4.4 判据 |

### 4.3 流量参数

- 发送方式：无
- 发送端口：
- 接收端口：-
- 报文特征（含帧长）：无；帧长按测试仪默认
- 发送模式与速率：无
- 发送数量 / 时长：无

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | `show ip ospf neighbor` | 六台设备所有直连邻居均为 `Full` |
| 表项面 | `show ip route 203.0.113.2`、`show ip ospf route` | 基线两条等价主路径；单成员故障后只剩另一条；双成员故障后出现两条独立 LFA 路径 |
| 计数 / 告警面 | `show ip ospf fast-reroute per-prefix` | 两行 LFA 明细共存，Primary/Backup 组合不同且均非另一个 ECMP 成员 |
| 转发面 | 逻辑端口 B 抓包匹配数、`ping 6.6.6.6` | 单成员故障周期匹配数大于 5950，双成员故障周期大于 5900，ping 丢包率 = 0% |
| 恢复 / 资源面 | 恢复后的路由与 LFA 明细 | ECMP 与两条独立 LFA 明细回到基线 |

判定规则：

- 步骤 1：`show ip ospf neighbor` 中六台设备所有直连邻居均为 `Full`；`show ip route 203.0.113.2` 同时出现 `10.0.12.2` 和 `10.0.13.2`；`show ip ospf route` 中 `203.0.113.0/24` 同时有 `via 10.0.12.2` 和 `via 10.0.13.2`。
- 步骤 2：`show ip ospf fast-reroute per-prefix` 同时出现 `203.0.113.0/24` 的两行明细，Primary `2.2.2.2` 与 `3.3.3.3` 对应的 Backup 分别覆盖 `10.0.14.2` 和 `10.0.15.2`，且两者互不相同；不出现 `2.2.2.2 -> 10.0.13.2` 和 `3.3.3.3 -> 10.0.12.2`；`ping 6.6.6.6` 丢包率 = 0%。
- 步骤 3：关闭 `PortA` 后，`show ip route 203.0.113.2` 只剩 `10.0.13.2, via`；`ping 6.6.6.6` 丢包率 = 0%；接收匹配报文数大于 5950。
- 步骤 4：恢复 `PortA` 后，ECMP 两条下一跳和两条独立 LFA 明细恢复。
- 步骤 5：关闭 `PortB` 后，`show ip route 203.0.113.2` 只剩 `10.0.12.2, via`；`ping 6.6.6.6` 丢包率 = 0%；接收匹配报文数大于 5950。
- 步骤 6：恢复 `PortB` 后，ECMP 与两条独立 LFA 明细恢复。
- 步骤 7：同时关闭 `PortA` 和 `PortB` 后，`show ip route 203.0.113.2` 同时出现 `10.0.14.2, via` 和 `10.0.15.2, via`；`ping 6.6.6.6` 丢包率 = 0%；接收匹配报文数大于 5900。
- 步骤 8：恢复 `PortA` 和 `PortB` 后，ECMP 两条主下一跳和两条独立 LFA 明细全部恢复，`ping 6.6.6.6` 丢包率 = 0%。

## 5. 清理

六台设备删除 OSPF 进程、Loopback、接口地址和静态 ARP，DUTA 额外删除 candidate disable，所有接口恢复二层状态。

DUTA 清理示例：

```text
configure terminal
no router ospf
interface PortA
no shutdown
no ip ospf fast-reroute per-prefix candidate disable
no ip ospf network
no ip address
switchport
exit
interface PortB
no shutdown
no ip ospf fast-reroute per-prefix candidate disable
no ip ospf network
no ip address
switchport
exit
interface PortC
no shutdown
no ip ospf network
no ip address
switchport
exit
interface PortD
no shutdown
no ip ospf network
no ip address
switchport
exit
interface PortE
no shutdown
no ip address
switchport
exit
no interface loopback0
end
```

DUTB～DUTF 按各自实际配置的接口、地址和 ARP 对称清理。清理后检查：

```text
show running-config | include router ospf
show running-config | include fast-reroute
show ip ospf processes-count
```

- 现场保留：默认清理。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 协议状态面 | 见 4.4 判据 |  |  |  |
| 表项面 | 见 4.4 判据 |  |  |  |
| 计数 / 告警面 | 见 4.4 判据 |  |  |  |
| 转发面 | 见 4.4 判据 |  |  |  |
| 恢复 / 资源面 | 见 4.4 判据 |  |  |  |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0200` |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
