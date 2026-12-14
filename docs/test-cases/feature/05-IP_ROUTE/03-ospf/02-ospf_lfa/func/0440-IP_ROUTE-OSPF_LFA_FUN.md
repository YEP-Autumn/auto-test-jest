# RFC 8518 Figure 1 中共享同一主下一跳的 MHP 在主链路故障后保持可达

## 1. 基本信息

- 用例编号：`0440`
- 用例标题：RFC 8518 Figure 1 中共享同一主下一跳的 MHP 在主链路故障后保持可达
- 所属特性 / 分组：`05-IP_ROUTE` / `OSPF配置` / `OSPF LFA`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 按实际执行环境填写；DUT 数量：7 台 |
| 软件版本 | 支持 `fast-reroute per-prefix enable` |
| License | 无 |
| 端口数量 | 每台设备 2～3 个三层接口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
                              +----------+                     +----------+
                              |   DUTA   |---PortA <=> PortA---|   DUTB   |
                              +--+-----+-+                     +----+-----+
                                 |     |                            |
                               PortB PortC                        PortB
                                 |     |                            |
    +----------------------------+     |                            |
    |                                  |                            |
  PortA                                |                          PortA
    |                                  |                            |
+---+------+                           |                       +----+-----+
|   DUTD   |                           |                       |   DUTC   |
+--+-------+                           |                       +----+-----+
   |                                   |                            |
 PortB   +-----------------------------+                          PortB
   |     |                                                          |
 PortB PortA                                                      PortA
   |     |                                                          |
+--+-----+-+                    +----------+                   +----+-----+
|   DUTE   |---PortC <=> PortA--|   DUTF   |--PortB <=> PortB--|   DUTG   |
+----------+                    +----------+                   +----------+
```

|   DUTD   |                           |                       |   DUTC   |
| 链路      | 网段        | 端点地址                       | 开销          |
| --------- | ----------- | ------------------------------ | ------------- |
| S-A       | 10.1.2.0/24 | S=10.1.2.1，A=10.1.2.2         | 8             |
| S-C       | 10.1.4.0/24 | S=10.1.4.1，C=10.1.4.2         | 5             |
| S-E       | 10.1.5.0/24 | S=10.1.5.1，E=10.1.5.2         | 5             |
| A-B       | 10.2.3.0/24 | A=10.2.3.1，B=10.2.3.2         | 5             |
| B-F       | 10.3.7.0/24 | B=10.3.7.1，F=10.3.7.2         | 5             |
| C-E       | 10.4.5.0/24 | C=10.4.5.1，E=10.4.5.2         | 5             |
| E-M       | 10.5.6.0/24 | E=10.5.6.1，M=10.5.6.2         | 4             |
| M-F       | 10.6.7.0/24 | M=10.6.7.1，F=10.6.7.2         | 1             |
| Loopback0 | 主机路由    | 10.255.0.1/32 ～ 10.255.0.7/32 | 1             |
| MHP P     | 主机路由    | 192.0.2.1/32，E/F 双端发布     | E-P=10，F-P=5 |

## 3. 预置条件

### 3.1 初始状态

- 初始状态：接口处于默认二层状态；OSPF 进程、Loopback、L3 地址和 LFA 配置为空；拓扑后端已建立并启用对应链路

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA（S）：

```text
configure terminal
interface PortA
no switchport
ip address 10.1.2.1/24
ip ospf network point-to-point
ip ospf cost 8
exit
interface PortB
no switchport
ip address 10.1.4.1/24
ip ospf network point-to-point
ip ospf cost 5
exit
interface PortC
no switchport
ip address 10.1.5.1/24
ip ospf network point-to-point
ip ospf cost 5
exit
interface loopback0
ip address 10.255.0.1/32
exit
router ospf
router-id 10.255.0.1
network 10.1.2.0/24 area 0
network 10.1.4.0/24 area 0
network 10.1.5.0/24 area 0
network 10.255.0.1/32 area 0
exit
end
```

DUTB～DUTF 按第 2 节地址与开销配置。DUTE（E）通过 loopback1 本地持有 `192.0.2.1/32` 并发布到 OSPF；DUTG（F）通过 `ip route 192.0.2.1/32 10.6.7.1` 加 `redistribute static` 发布同一前缀。全部邻居 `Full` 后，在各设备 OSPF 进程视图执行 `fast-reroute per-prefix enable`。

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 配置 | 配置生效 | `show running-config \ | include router ospf`、`show running-config \ |
| 邻居基线 | 邻居基线 | `show ip ospf neighbor` | 所有直连邻居均为 `Full` |
| MHP 主下一跳基线 | MHP 主下一跳基线 | `show ip route 192.0.2.1` | 下一跳为 `10.1.5.2`（经 E） |
| LFA 使能 | LFA 使能 | `show ip ospf fast-reroute per-prefix` | `Fast-reroute per-prefix : enabled` |
| LFA 计算 | LFA 计算 | `show ip ospf fast-reroute per-prefix` | `Calculation` 的 `runs` 大于 0 |
| 受保护前缀 | 受保护前缀 | `show ip ospf fast-reroute per-prefix` | `Protected by LFA` 大于 0 |
| 连通性基线 | 连通性基线 | `ping 192.0.2.1` | `0% packet loss` |
| 触发故障 | 触发故障 | 关闭 DUTA 的 `PortC` | 见 4.3 |
| 恢复链路 | 恢复链路 | 恢复 DUTA 的 `PortC` | 见 4.4 |
| 恢复 | 链路恢复 | 在 DUTA 的 `PortC` 执行 `no shutdown` | `10.1.5.2` 邻居恢复 `Full` |
| 恢复 | 主下一跳回切 | `show ip route 192.0.2.1` | 下一跳回到 `10.1.5.2`（经 E） |
| 恢复 | 保护计数恢复 | `show ip ospf fast-reroute per-prefix` | `Protected by LFA` 大于 0 |
| 恢复 | 转发恢复 | `ping 192.0.2.1` | `0% packet loss` |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |
| 观测 | 观测与判定 | 按 4.4 执行 | 见 4.4 判据 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | `show ip ospf neighbor` | 所有直连邻居 `Full`；故障期间 `10.1.5.2` 邻居断开 |
| 表项面 | `show ip route 192.0.2.1`、`show ip ospf route` | 基线下一跳 `10.1.5.2`，故障后为 `10.1.4.2`，恢复后回到 `10.1.5.2` |
| 计数 / 告警面 | `show ip ospf fast-reroute per-prefix` | `runs` 大于 0，`Protected by LFA` 大于 0 |
| 转发面 | `ping 192.0.2.1` | 基线、故障后、恢复后丢包率均为 0% |
| 恢复 / 资源面 | 恢复 `PortC` 后复查邻居、路由与保护计数 | 主下一跳与 LFA 保护计数恢复 |

判定规则：

- 步骤 1 至 7：配置项存在；邻居状态为 `Full`；`show ip route 192.0.2.1` 下一跳为 `10.1.5.2`；LFA 已使能且 `runs` 大于 0；`Protected by LFA` 大于 0；丢包率 = 0%。
- 步骤 8：关闭 `PortC` 后，`show ip route 192.0.2.1` 下一跳为 `10.1.4.2`，丢包率 = 0%。
- 步骤 9：恢复 `PortC` 后，下一跳回到 `10.1.5.2`，`Protected by LFA` 大于 0，丢包率 = 0%。

## 5. 清理

各设备执行：

```text
configure terminal
no router ospf
interface PortA
no shutdown
no ip ospf cost
no ip ospf network
no ip address
switchport
exit
interface PortB/PortC
no shutdown
no ip ospf cost
no ip ospf network
no ip address
switchport
exit
no interface loopback0
no interface loopback1
end
```

DUTG（F）额外执行 `no ip route 192.0.2.1/32 10.6.7.1`；DUTE（E）额外删除 loopback1。

清理后检查：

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
| `0440` |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
