# MVR VLAN 需先配置 VLAN 接口，配置后显示 Multicast VLAN

## 1. 基本信息

- 用例编号：`0040`
- 用例标题：MVR VLAN 需先配置 VLAN 接口，配置后显示 Multicast VLAN
- 所属特性 / 分组：`06-MULTICAST` / `06-mvr`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default` |
| 软件版本 | 接受本用例命令 |
| License | 无 |
| 端口数量 | 用例拓扑中的逻辑端口可用 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

单设备 CLI 用例，无需额外拓扑；设备通过管理网或带内口登录。

## 3. 预置条件

### 3.1 初始状态

- 初始状态：相关接口、VLAN、协议进程、ACL、QoS 对象处于默认状态；设备可通过 Telnet/SSH 登录，并可进入全局配置模式

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
ip igmp snooping
vlan database
vlan 100
exit
interface PortA
switchport mode access
switchport access vlan 100
exit
interface vlan100
ip address 10.100.0.1/24
exit
mvr
mvr vlan 100
mvr group 239.2.2.2
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 配置 | 下发配置 | 按 4.1 执行 | 命令均被接受 |
| 观测 | 观测与判定 | 按 4.4 执行 | 见 4.4 判据 |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 功能面 | `show running-config \| include mvr` | 回显应匹配 `mvr vlan 100 / mvr group 239.2.2.2` |
| 功能面 | `show mvr` | 回显应匹配 `MVR Running: TRUE / MVR Multicast VLAN: 100 / MVR Current Multicast Groups: 1` |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

## 5. 清理

DUTA：

```text
configure terminal
no mvr group 239.2.2.2
no mvr
no interface vlan100
interface PortA
no switchport access vlan
switchport mode access
exit
vlan database
no vlan 100
exit
no ip igmp snooping
end
```

- 用例结束后按第 5 章清理现场。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 功能面 | 见 4.4 判据 |  |  |  |
| 功能面 | 见 4.4 判据 |  |  |  |
| 恢复 / 资源面 | 见 4.4 判据 |  |  |  |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0040` |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
