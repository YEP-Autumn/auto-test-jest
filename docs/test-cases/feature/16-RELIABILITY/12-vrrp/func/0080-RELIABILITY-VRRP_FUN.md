# VRRP 通过 BFD 联动检测上行链路并触发主备切换

## 1. 基本信息

- 用例编号：`0080`
- 用例标题：VRRP 通过 BFD 联动检测上行链路并触发主备切换
- 所属特性 / 分组：`16-RELIABILITY` / `12-vrrp`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default` |
| 软件版本 | 支持本用例特性的软件版本，且接受 4.1 中全部命令 |
| License | 无 |
| 端口数量 | 至少 2 个可配置接口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
+--------+                   +--------+
|        |--PortA <=> PortA--|        |
|  DUTA  |                   |  DUTB  |
|        |--PortB <=> PortB--|        |
+--------+                   +--------+
```

| 设备 | 接口 | 对端设备 | 对端接口 |
| --- | --- | --- | --- |
| DUTA | PortA | DUTB | PortA |
| DUTA | PortB | DUTB | PortB |

## 3. 预置条件

### 3.1 初始状态

- 初始状态：DUT 接口处于默认二层状态；本用例涉及的 VLAN、VRF、协议进程、静态路由、ACL、QoS 对象及隧道均为空；测试仪端口（无）已按第 2 章拓扑连接；设备可通过管理网或带内口登录并进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
interface PortA
no switchport
ip address 10.0.12.1/24
exit
interface PortB
no switchport
ip address 10.1.12.1/24
exit
bfd test peer-ip 10.1.12.2 interface PortB auto
end
```

DUTB：

```text
configure terminal
interface PortA
no switchport
ip address 10.0.12.2/24
exit
interface PortB
no switchport
ip address 10.1.12.2/24
exit
bfd test peer-ip 10.1.12.1 interface PortB auto
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 下发初始配置 | 按 4.1 在 DUTA、DUTB 下发配置 | 所有配置命令均被接受，无错误回显 |
| 基线 | 等待就绪并检查 | DUTA：`show bfd session detail` | 在 30s 内轮询，回显包含 `Session State : Up` |
| 基线 | 等待就绪并检查 | DUTB：`show bfd session detail` | 在 30s 内轮询，回显包含 `Session State : Up` |
| 触发 | 下发触发/恢复配置 | DUTA：`track 10 bfd source interface PortB destination 10.1.12.2` | 命令执行成功，创建 track 10 并关联 BFD 会话，BFD 会话状态为 Up |
| 触发 | 下发触发/恢复配置 | DUTA：`router vrrp 1；track 10 decrement 150；interface PortA；priority 200；virtual-ip 10.0.12.100；advertisement-interval 1；enable` | 命令执行成功，DUTA VRRP group 1 优先级 200 且绑定 track 10，正常状态为 Master |
| 触发 | 下发触发/恢复配置 | DUTB：`router vrrp 1；interface PortA；priority 100；virtual-ip 10.0.12.100；advertisement-interval 1；enable` | 命令执行成功，DUTB VRRP group 1 优先级 100，正常状态为 Backup |
| 观测 | 等待就绪并检查 | DUTA：`show vrrp` | 在 30s 内轮询，回显包含 `State : Master` |
| 观测 | 等待就绪并检查 | DUTB：`show vrrp` | 在 20s 内轮询，回显包含 `State : Backup` |
| 触发 | 下发触发/恢复配置 | DUTA：`interface PortB；shutdown` | 命令执行成功，DUTA PortB down 导致 BFD 与 track 10 失效，DUTA 优先级降为 50，DUTB 成为 Master |
| 观测 | 等待就绪并检查 | DUTB：`show vrrp` | 在 30s 内轮询，回显包含 `State : Master` |
| 恢复 | 下发触发/恢复配置 | DUTA：`interface PortB；no shutdown` | 命令执行成功，DUTA PortB up、BFD 与 track 10 恢复，DUTA 优先级恢复 200 并重新成为 Master |
| 观测 | 等待就绪并检查 | DUTA：`show vrrp` | 在 30s 内轮询，回显包含 `State : Master` |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | DUTA：`show bfd session detail` | 在 30s 内轮询，回显包含 `Session State : Up` |
| 协议状态面 | DUTB：`show bfd session detail` | 在 30s 内轮询，回显包含 `Session State : Up` |
| 协议状态面 | DUTA：`show vrrp` | 在 30s 内轮询，回显包含 `State : Master` |
| 协议状态面 | DUTB：`show vrrp` | 在 20s 内轮询，回显包含 `State : Backup` |
| 协议状态面 | DUTB：`show vrrp` | 在 30s 内轮询，回显包含 `State : Master` |
| 表项面 | DUTA、DUTB：配置表项检查 | 4.1 中新增的配置对象已建立并写入设备运行配置/表项，无错误回显 |
| 计数 / 告警面 | DUTA：告警与日志检查 | 设备无新增异常告警或错误日志 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

DUTA：

```text
configure terminal
router vrrp 1
disable
exit
no router vrrp 1
no track 10
no bfd test
interface PortA
no ip address
switchport
exit
interface PortB
no ip address
switchport
end
```

DUTB：

```text
configure terminal
router vrrp 1
disable
exit
no router vrrp 1
no bfd test
interface PortA
no ip address
switchport
exit
interface PortB
no ip address
switchport
end
```

清理后检查：

- 在 DUTA、DUTB 执行 `show running-config`，确认 4.1 与 4.2 中新增的配置对象均已删除，残留对象数 = 0。
- 清理命令返回成功，无 `% Invalid input`、`% Incomplete command` 等错误回显。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 步骤：基线 / 下发初始配置 | 所有配置命令均被接受，无错误回显 |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 30s 内轮询，回显包含 `Session State : Up` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 30s 内轮询，回显包含 `Session State : Up` |  |  |  |
| 步骤：触发 / 下发触发/恢复配置 | 命令执行成功，创建 track 10 并关联 BFD 会话，BFD 会话状态为 Up |  |  |  |
| 步骤：触发 / 下发触发/恢复配置 | 命令执行成功，DUTA VRRP group 1 优先级 200 且绑定 track 10，正常状态为 Master |  |  |  |
| 步骤：触发 / 下发触发/恢复配置 | 命令执行成功，DUTB VRRP group 1 优先级 100，正常状态为 Backup |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 30s 内轮询，回显包含 `State : Master` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 20s 内轮询，回显包含 `State : Backup` |  |  |  |
| 步骤：触发 / 下发触发/恢复配置 | 命令执行成功，DUTA PortB down 导致 BFD 与 track 10 失效，DUTA 优先级降为 50，DUTB 成为 Master |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 30s 内轮询，回显包含 `State : Master` |  |  |  |
| 步骤：恢复 / 下发触发/恢复配置 | 命令执行成功，DUTA PortB up、BFD 与 track 10 恢复，DUTA 优先级恢复 200 并重新成为 Master |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 30s 内轮询，回显包含 `State : Master` |  |  |  |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 观测：协议状态面 / DUTA：`show bfd session detail` | 在 30s 内轮询，回显包含 `Session State : Up` |  |  |  |
| 观测：协议状态面 / DUTB：`show bfd session detail` | 在 30s 内轮询，回显包含 `Session State : Up` |  |  |  |
| 观测：协议状态面 / DUTA：`show vrrp` | 在 30s 内轮询，回显包含 `State : Master` |  |  |  |
| 观测：协议状态面 / DUTB：`show vrrp` | 在 20s 内轮询，回显包含 `State : Backup` |  |  |  |
| 观测：协议状态面 / DUTB：`show vrrp` | 在 30s 内轮询，回显包含 `State : Master` |  |  |  |
| 观测：表项面 / DUTA、DUTB：配置表项检查 | 4.1 中新增的配置对象已建立并写入设备运行配置/表项，无错误回显 |  |  |  |
| 观测：计数 / 告警面 / DUTA：告警与日志检查 | 设备无新增异常告警或错误日志 |  |  |  |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
