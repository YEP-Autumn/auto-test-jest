# Storm Control trap action 字段矩阵（type × mode × direction）

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：Storm Control trap action 字段矩阵（type × mode × direction）
- 所属特性 / 分组：`03-ETHERNET` / `风暴控制配置` / `trap 动作`
- 级别：P1
- 类型：流量

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default`；测试仪端口：StreamPort.A / StreamPort.B；表项、实例或邻居数满足用例要求 |
| 软件版本 | 无 |
| License | 支持trap 动作相关命令 |
| 端口数量 | 至少 2 个可配置接口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
                         +--------+
 StreamPort.A <=> PortA--|  DUTA  |--PortB <=> StreamPort.B
                         +--------+
```

用例拓扑如下。执行前按对应拓扑完成设备与测试仪连线。
适用用例：0010
内置拓扑：`LinkConstraint.one_device_topo_links_type_1`。

## 3. 预置条件

### 3.1 初始状态

- 初始状态：设备接口处于默认二层或三层状态；本文档涉及的 VLAN、VRF、协议进程、静态路由、隧道、ACL、QoS 对象均为空；测试仪端口已连接并可用，收发端口与拓扑中的 `StreamPort` 对应；设备已具备 console、telnet 或 ssh 登录方式，可进入全局配置模式

## 4. 测试步骤与预期结果

### 4.1 配置

```text
configure terminal
snmp-server enable
snmp-server community public read-only
snmp-server usm-user admin authentication md5 admin123
snmp-server notify notif1 tag trap1 trap
snmp-server target-address targ1 param parm1 1.1.1.2 taglist trap1
snmp-server target-params parm1 user admin security-model v3 message-processing v3 auth
snmp-server trap target-address 1.1.1.2 community public
interface PortA
storm-control unicast level 0.01
storm-control action trap
exit
interface PortB
no switchport
ip address 1.1.1.1/24
quit
arp 1.1.1.2 1.1.12
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 配置 | 下发配置 | 按 4.1 执行 | 命令均被接受 |
| 观测 | 执行 `show running-config` | `show running-config` | 见 4.4 判据 |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 表项 / 配置面 | `show running-config` | 回显包含 `snmp-server enable` 及本用例其他配置 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

## 5. 清理

```text
configure terminal
no snmp-server enable
no snmp-server community public
no snmp-server usm-user admin
no snmp-server notify notif1
no snmp-server trap target-address 1.1.1.2 community public
no snmp-server target-params parm1
no snmp-server target-address targ1
no arp 1.1.1.2
interface PortA
no storm-control unicast
no storm-control action
exit
interface PortB
switchport
end
```

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 表项 / 配置面 | 见 4.4 判据 | | | |
| 恢复 / 资源面 | 见 4.4 判据 | | | |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0010` | | | |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
