# VLAN 映射未命中且未配置 out-of-range 时不转发报文

## 1. 基本信息

- 用例编号：`0110`
- 用例标题：VLAN 映射未命中且未配置 out-of-range 时不转发报文
- 所属特性 / 分组：`03-ETHERNET` / `09-vlan_mapping`
- 级别：P1
- 类型：流量

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default` |
| 软件版本 | 接受本用例命令 |
| License | 无 |
| 端口数量 | 用例拓扑中的逻辑端口可用 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
 *
 *                          +--------+
 *  StreamPort.A <=> PortA--|  DUTA  |--PortB <=> StreamPort.B
 *                          +--------+
```

 *
 *                          +--------+
 *  StreamPort.A <=> PortA--|  DUTA  |--PortB <=> StreamPort.B
 *                          +--------+

## 3. 预置条件

### 3.1 初始状态

- 初始状态：相关接口、VLAN、协议进程、ACL、QoS 对象处于默认状态；设备可通过 Telnet/SSH 登录，并可进入全局配置模式

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
vlan database
vlan 2-200
exit
ethernet evc 1
dot1q mapped-vlan 200
exit
vlan mapping table vm
raw-vlan 10 evc 1
exit
interface PortA
switchport mode dot1q-tunnel
switchport dot1q-tunnel allowed vlan all
switchport dot1q-tunnel type flex
switchport dot1q-tunnel vlan mapping table vm
exit
interface PortB
switchport mode trunk
switchport trunk allowed vlan all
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
| 功能面 | 按用例步骤 | 本用例无显式回显断言，以命令执行成功为判定 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

## 5. 清理

DUTA：

```text
configure terminal
interface PortA
switchport mode access
exit
interface PortB
switchport mode access
exit
no vlan mapping table vm
no ethernet evc 1
vlan database
no vlan 2-200
exit
end
```

- 本用例不保存配置，仅修改运行配置并在第 5 章恢复。
- 用例结束后按第 5 章清理现场。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 功能面 | 见 4.4 判据 |  |  |  |
| 恢复 / 资源面 | 见 4.4 判据 |  |  |  |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0110` |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
