# ECMP 的每个成员分别使用各自的 LFA 备份路径，单成员故障时 1 包/ms 丢包少于 50 个

## 1. 基本信息

- 用例编号：`0190`
- 用例标题：ECMP 的每个成员分别使用各自的 LFA 备份路径，单成员故障时 1 包/ms 丢包少于 50 个
- 所属特性 / 分组：`05-IP_ROUTE` / `OSPF配置` / `OSPF LFA`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 按实际执行环境填写；拓扑后端：能建立四设备环及两个测试仪接入链路；测试仪：支持 burst 发送、UDP 源端口修改与抓包计数 |
| 软件版本 | 支持 `fast-reroute per-prefix enable` |
| License | 无 |
| 端口数量 | 每台 DUT 至少 2 个三层接口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
                          +--------+                   +--------+
  StreamPort.A <=> PortB--|  DUTA  |--PortA <=> PortA--|  DUTB  |
                          +---+----+                   +---+----+
                              |                            |
                            PortD                        PortB
                              |                            |
                            PortD                        PortB
                              |                            |
                          +---+----+                   +---+----+
                          |  DUTD  |--PortC <=> PortC--|  DUTC  |
                          +--------+                   +---+----+
                                                           |
                                                          PortA
                                                           |
                                                      StreamPort.B
```

| 链路                      | 网段            | 端点地址                                               | 开销  |
| ------------------------- | --------------- | ------------------------------------------------------ | ----- |
| 逻辑端口 A ↔ DUTA PortB | 198.51.100.0/24 | A 侧 198.51.100.1，测试仪 198.51.100.2                 | 1     |
| A-B                       | 10.0.12.0/24    | A=10.0.12.1，B=10.0.12.2                               | 1 / 1 |
| B-C                       | 10.0.23.0/24    | B=10.0.23.1，C=10.0.23.2                               | 1 / 1 |
| C-D                       | 10.0.34.0/24    | C=10.0.34.1，D=10.0.34.2                               | 1 / 1 |
| D-A                       | 10.0.41.0/24    | D=10.0.41.1，A=10.0.41.2                               | 1 / 1 |
| DUTC PortA ↔ 逻辑端口 B | 203.0.113.0/24  | C 侧 203.0.113.1，测试仪 203.0.113.2                   | 1     |
| Loopback0                 | 主机路由        | A=1.1.1.1/32，B=2.2.2.2/32，C=3.3.3.3/32，D=4.4.4.4/32 | 1     |

## 3. 预置条件

### 3.1 初始状态

- 初始状态：接口处于默认二层状态；OSPF 进程、Loopback、L3 地址、静态 ARP 和 LFA 配置为空；拓扑后端已建立四设备环及两个测试仪接入链路

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA/DUTB/DUTC/DUTD 按拓扑配置 OSPF 点对点接口、Loopback 和 `fast-reroute per-prefix enable`；DUTA 增加测试仪接入口 `198.51.100.1/24`，DUTC 增加测试仪出口 `203.0.113.1/24` 和静态 ARP `203.0.113.2 0002.0002.0002`。

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 邻居状态 | 邻居状态 | `show ip ospf neighbor` | 四台设备邻居均为 `Full` |
| ECMP 下一跳 | ECMP 下一跳 | `show ip route 203.0.113.2` | 同时出现 `10.0.12.2, via` 和 `10.0.41.1, via` |
| OSPF 路由 | OSPF 路由 | `show ip ospf route` | `203.0.113.0/24` 同时有 `via 10.0.12.2` 和 `via 10.0.41.1` |
| LFA 明细行 1 | LFA 明细行 1 | `show ip ospf fast-reroute per-prefix` | `203.0.113.0/24`，Primary `2.2.2.2`，Backup `10.0.41.1` |
| LFA 明细行 2 | LFA 明细行 2 | `show ip ospf fast-reroute per-prefix` | `203.0.113.0/24`，Primary `4.4.4.4`，Backup `10.0.12.2` |
| 连通性 | 连通性 | `ping 3.3.3.3` | `0% packet loss` |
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
| 协议状态面 | `show ip ospf neighbor` | 四台设备邻居均为 `Full` |
| 表项面 | `show ip route 203.0.113.2`、`show ip ospf route` | 基线两条等价下一跳；单成员故障后只保留另一条 |
| 计数 / 告警面 | `show ip ospf fast-reroute per-prefix` | 两行 LFA 明细共存，Primary/Backup 组合符合基线 |
| 转发面 | 逻辑端口 B 抓包匹配数、`ping 3.3.3.3` | 每周期接收匹配数大于 5950，ping 丢包率 = 0% |
| 恢复 / 资源面 | 恢复后的路由与 LFA 明细 | ECMP 与两条独立 LFA 明细回到基线 |

判定规则：

- 步骤 1：`show ip ospf neighbor` 中四台设备邻居均为 `Full`；`show ip route 203.0.113.2` 同时出现 `10.0.12.2` 和 `10.0.41.1`；`show ip ospf route` 中 `203.0.113.0/24` 同时有 `via 10.0.12.2` 和 `via 10.0.41.1`。
- 步骤 2：`show ip ospf fast-reroute per-prefix` 同时出现 `203.0.113.0/24` 的 `2.2.2.2 -> 10.0.41.1` 和 `4.4.4.4 -> 10.0.12.2` 两行；`ping 3.3.3.3` 丢包率 = 0%。
- 步骤 3：关闭 `PortA` 后，`show ip route 203.0.113.2` 只剩 `10.0.41.1, via`；`ping 3.3.3.3` 丢包率 = 0%；接收匹配报文数大于 5950。
- 步骤 4：恢复 `PortA` 后，`10.0.12.2` 和 `10.0.41.1` 两条下一跳重新出现，LFA 明细两行恢复，`ping 3.3.3.3` 丢包率 = 0%。
- 步骤 5：关闭 `PortD` 后，`show ip route 203.0.113.2` 只剩 `10.0.12.2, via`；`ping 3.3.3.3` 丢包率 = 0%；接收匹配报文数大于 5950。
- 步骤 6：恢复 `PortD` 后，ECMP 两条下一跳和 LFA 明细两行全部恢复，`ping 3.3.3.3` 丢包率 = 0%。

## 5. 清理

四台设备删除 OSPF 进程、Loopback、接口地址和静态 ARP，并将测试仪接入接口恢复二层状态。

关键清理命令以 DUTA 为例：

```text
configure terminal
no router ospf
interface PortA
no shutdown
no ip ospf network
no ip address
switchport
exit
interface PortB
no shutdown
no ip address
switchport
exit
interface PortD
no shutdown
no ip ospf network
no ip address
switchport
exit
no interface loopback0
end
```

DUTB/DUTC/DUTD 按各自实际配置的接口、地址和 ARP 对称清理。清理后检查：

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
| `0190` |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
