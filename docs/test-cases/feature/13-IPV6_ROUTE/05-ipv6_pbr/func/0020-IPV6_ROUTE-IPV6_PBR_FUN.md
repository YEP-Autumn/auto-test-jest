# IPv6 PBR 支持 IPv6 ACL 匹配与下一跳策略

## 1. 基本信息

- 用例编号：`0020`
- 用例标题：IPv6 PBR 支持 IPv6 ACL 匹配与下一跳策略
- 所属特性 / 分组：`13-IPV6_ROUTE` / `05-ipv6_pbr`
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
ipv6 enable
ipv6 access-list acl_p6
permit any 3000::1/128 any
exit
route-map rmap_p6 permit 10
match ipv6 address acl_p6
set ipv6 next-hop 3020::2
exit
interface PortA
no switchport
ipv6 address 3020::1/64
ip policy route-map rmap_p6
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
| 功能面 | `show route-map rmap_p6` | 回显应匹配 `route-map rmap_p6, permit, sequence 10 / ipv6 address acl_p6 / ipv6 next-hop 3020::2` |
| 功能面 | `show ip policy route-map` | 回显应匹配 `Route-map / rmap_p6 / PortA` |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

## 5. 清理

DUTA：

```text
configure terminal
interface PortA
no ip policy route-map
no ipv6 address 3020::1/64
switchport
exit
no route-map rmap_p6
no ipv6 access-list acl_p6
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
| `0020` |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
