# 测试MPLS VPWS 中间节点支持agg接口对MPLS内层src mac进行负载均衡

## 1. 基本信息

- 用例编号：`0180`
- 用例标题：测试MPLS VPWS 中间节点支持agg接口对MPLS内层src mac进行负载均衡
- 所属特性 / 分组：`19-MPLS` / `MPLS配置` / `MPLS 负载分担`
- 级别：P1
- 类型：流量

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`mpls`；DUTA/DUTB/DUTC 组成 VPWS 网络 |
| 软件版本 | 支持 `mpls-l2-circuit`、LDP、static-channel-group |
| License | 支持 MPLS 负载分担相关命令 |
| 端口数量 | DUTA/DUTB/DUTC 共至少 4 个接口 |
| 测试仪端口数量 | 1 个（StreamPort.B） |

## 2. 组网与拓扑

```text
                         +--------+                   +--------+
 StreamPort.A <=> PortD--|  DUTA  |--PortA <=> PortA--|  DUTB  |--PortB
                         |        |--PortC <=> PortC--|        |    |
                         +--------+                   +--------+    |
                                                                    |
                                                      +--------+    |
                              StreamPort.B <=> PortD--|  DUTC  |--PortB
                                                      +--------+
```

## 3. 预置条件

### 3.1 初始状态

- 初始状态：设备接口为默认态，VLAN、VPLS、VPWS、LDP、RIP、loopback 均为空；测试仪端口已连接；默认清理现场，无需预先配置

## 4. 测试步骤与预期结果

### 4.1 配置

DUTB：
```text
clear counters
```
DUTA：
```text
configure terminal
interface PortA
no switchport
static-channel-group 1
exit
interface PortC
no switchport
static-channel-group 1
exit
interface agg1
label-switching
ip address 11.11.9.1/24
enable-ldp
exit
interface PortD
switchport mode trunk
mpls-l2-circuit t1 vlan 2
exit
interface loopback0
ip address 11.11.1.1/32
exit
mpls l2-circuit t1 200 11.11.4.4 raw
router rip
network 11.11.0.0/16
exit
router ldp
router-id 11.11.1.1
targeted-peer 11.11.4.4
transport-address 11.11.1.1
end
```
DUTB：
```text
configure terminal
interface PortB
no switchport
label-switching
ip address 11.11.13.2/24
enable-ldp
exit
interface PortA
no switchport
static-channel-group 1
exit
interface PortC
no switchport
static-channel-group 1
exit
interface agg1
label-switching
ip address 11.11.9.2/24
enable-ldp
exit
interface loopback0
ip address 11.11.2.2/32
exit
router rip
network 11.11.0.0/16
exit
router ldp
router-id 11.11.2.2
end
```
DUTB：
```text
configure terminal
no mpls parser control-word exist
interface PortB
snooping-parser enable
exit
hash-field mpls
mpls inner macsa
exit
hash-value global
port-channel select mpls
end
```
DUTC：
```text
configure terminal
interface PortB
no switchport
label-switching
ip address 11.11.13.4/24
enable-ldp
exit
interface PortD
switchport mode trunk
mpls-l2-circuit t1 vlan 2
exit
interface loopback0
ip address 11.11.4.4/32
exit
mpls l2-circuit t1 200 11.11.1.1 raw
router rip
network 11.11.0.0/16
exit
router ldp
router-id 11.11.4.4
targeted-peer 11.11.1.1
transport-address 11.11.4.4
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 配置 | 下发 DUTB 计数器清零 | 按 4.1 执行 | 计数清零 |
| 配置 | 配置 DUTA | 按 4.1 执行 | 命令均被接受 |
| 配置 | 配置 DUTB | 按 4.1 执行 | 命令均被接受 |
| 配置 | 配置 DUTC | 按 4.1 执行 | 命令均被接受 |
| 等待 | 固定等待 30 秒 | 无 | 等待结束 |
| 等待 | DUTB LDP 邻居就绪 | `show ldp session` | 11.11.1.1 与 11.11.4.4 均为 OPERATIONAL |
| 等待 | DUTA/DUTC VC 就绪 | `show ldp mpls-l2-circuit` | Up ethernet |
| 发送 | 发送负载分担流量 | StreamPort.B 发送 STEP 1200 报文 | 见 4.4 判据 |
| 观测 | 检查成员链路计数 | `show interface PortA` / `show interface PortC` | 两条成员链路 Transmitted unicast 均大于 500 |
| 清理 | 清理 DUTA/DUTB/DUTC | 按第 5 章执行 | 无本用例残留 |

### 4.3 流量参数

- 发送方式：测试仪
- 发送端口：StreamPort.B
- 接收端口：DUTB 成员链路 PortA / PortC（端口统计）
- 报文特征（含帧长）：Ethernet + VLAN 2 + IPv4 1.1.1.1 → 2.2.2.2；源 MAC 递增；帧长按测试仪默认
- 发送模式与速率：STEP，1200 个报文
- 发送数量 / 时长：1200 个报文

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | `show ldp session` | DUTB 的 11.11.1.1 与 11.11.4.4 均为 `OPERATIONAL` |
| 表项面 | `show ldp mpls-l2-circuit` | DUTA / DUTC 的 VC 为 `Up ethernet` |
| 转发面 | `show interface PortA`、`show interface PortC` | 成员链路 `Transmitted unicast` 均大于 500，流量按内层源 MAC 分担 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

## 5. 清理

DUTA：
```text
configure terminal
interface PortA
no static-channel-group
switchport
exit
interface PortC
no static-channel-group
switchport
exit
interface PortD
no mpls-l2-circuit t1 vlan 2
switchport mode access
exit
no interface loopback 0
no mpls l2-circuit t1
no router rip
no router ldp
end
```
DUTB：
```text
configure terminal
mpls parser control-word exist
interface PortB
no snooping-parser enable
exit
hash-value global
no port-channel select
exit
no hash-field mpls
end
```
DUTB：
```text
configure terminal
interface PortB
switchport
disable-ldp
exit
interface PortA
no static-channel-group
switchport
exit
interface PortC
no static-channel-group
switchport
exit
no interface loopback 0
no router rip
no router ldp
end
```
DUTC：
```text
configure terminal
interface PortB
switchport
disable-ldp
exit
interface PortD
no mpls-l2-circuit t1 vlan 2
switchport mode access
exit
no interface loopback 0
no mpls l2-circuit t1
no router rip
no router ldp
end
```

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 协议状态面 | 见 4.4 判据 | | | |
| 表项面 | 见 4.4 判据 | | | |
| 转发面 | 见 4.4 判据 | | | |
| 恢复 / 资源面 | 见 4.4 判据 | | | |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0180` | | | |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
