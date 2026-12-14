# MVR6 将源 VLAN 的 IPv6 组播流量复制到接收 VLAN 的静态组成员端口

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：MVR6 将源 VLAN 的 IPv6 组播流量复制到接收 VLAN 的静态组成员端口
- 所属特性 / 分组：`14-IPV6_MULTICAST` / `05-mvr6`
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

单设备 CLI 用例，无需额外拓扑；设备通过管理网或带内口登录。

## 3. 预置条件

### 3.1 初始状态

- 初始状态：接口和业务配置处于默认状态

## 4. 测试步骤与预期结果

### 4.1 配置

```text
configure terminal
ipv6 enable
no ipv6 multicast-routing
ipv6 mld snooping
vlan database
vlan 111
vlan 10
exit
interface vlan111
interface vlan10
interface PortA
switchport mode access
switchport access vlan 111
interface PortB
switchport access vlan 10
ipv6 mld snooping vlan 111
ipv6 mld snooping vlan 10
ipv6 mld snooping vlan 10 static-group ff3e::1 interface PortB
mvr6
mvr6 vlan 111
mvr6 group ff3e::1 1
mvr6 source-address fe80::1
mvr6 type source
mvr6 type receiver vlan 10
end
no mvr6 type
no switchport access vlan
no mvr6 group ff3e::1 1
no mvr6 source-address
no mvr6
no ipv6 mld snooping vlan 10 static-group ff3e::1 interface PortB
no ipv6 mld snooping vlan 10
no ipv6 mld snooping vlan 111
no ipv6 mld snooping
no interface vlan111
no interface vlan10
no vlan 111
no vlan 10
ipv6 multicast-routing
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 配置 | 下发配置 | 按 4.1 执行 | 命令均被接受 |
| 观测 | 发送流量并检查收包统计 | 发送流量并检查收包统计 | 见 4.4 判据 |
| 清理 | 清理 | 按第 5 章执行 | 无本用例残留 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 功能面 | 发送流量并检查收包统计 | 正向用例：命令被接受，查询/显示结果与预期一致；负向用例：非法参数被设备拒绝，且不产生残留配置 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

判定规则：

- 正向用例：命令被接受，查询/显示结果与预期一致。
- 负向用例：非法参数被设备拒绝，且不产生残留配置。

补充说明：

- 本用例为自有功能点体系中的场景，不绑定外部清单编号。

## 5. 清理

执行人员应在设备上删除本用例创建的配置；如异常中断，按 4.1 中的命令逐条 `no` 删除。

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
| `0010` |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
