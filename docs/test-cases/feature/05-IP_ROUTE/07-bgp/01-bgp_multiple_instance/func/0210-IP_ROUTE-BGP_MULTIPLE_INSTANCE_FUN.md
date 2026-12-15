# 测试BGP多实例配置 ipv6 地址族路由重分布

## 1. 基本信息

- 用例编号：`0210`
- 用例标题：测试BGP多实例配置 ipv6 地址族路由重分布
- 所属特性 / 分组：`05-IP_ROUTE` / `07-bgp` / `01-bgp_multiple_instance`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`ipv6`；表项、实例或邻居数满足用例要求 |
| 软件版本 | 支持本用例特性的软件版本，且接受 4.1 中全部命令 |
| License | 支持BGP多实例相关命令 |
| 端口数量 | 至少 4 个可配置接口 |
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

- 初始状态：DUT 接口处于默认二层状态；本用例涉及的 VLAN、VRF、协议进程、静态路由、ACL、QoS 对象及隧道均为空；本用例不使用测试仪端口；设备可通过管理网或带内口登录并进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

DUTA：

```text
configure terminal
ipv6 enable
router-id 1.1.1.1
interface PortA
no switchport
ipv6 address 1::1/64
exit
interface PortB
no switchport
ipv6 address 2::1/64
exit
router bgp 100 view test1
neighbor 1::2 remote-as 100
exit
router bgp 200 view test2
neighbor 2::2 remote-as 200
end
```

DUTB：

```text
configure terminal
ipv6 enable
router-id 2.2.2.2
interface PortA
no switchport
ipv6 address 1::2/64
exit
interface PortB
no switchport
ipv6 address 2::2/64
exit
interface PortD
no switchport
ip address 10.10.10.1/24
exit
ip route 100.100.100.0/24 10.10.10.2
router bgp 100 view test1
neighbor 1::1 remote-as 100
neighbor 1::1 as-origination-interval 1
neighbor 1::1 advertisement-interval 0
exit
router bgp 200 view test2
neighbor 2::1 remote-as 200
neighbor 2::1 as-origination-interval 1
neighbor 2::1 advertisement-interval 0
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 下发初始配置 | 按 4.1 在 DUTA、DUTB 下发配置 | 所有配置命令均被接受，无错误回显 |
| 基线 | 等待就绪并检查 | DUTA：`show interface PortA` | 回显包含 `Interface current state: UP` |
| 基线 | 等待就绪并检查 | DUTA：`show interface PortB` | 回显包含 `Interface current state: UP` |
| 基线 | 等待就绪并检查 | DUTA：`ping ipv6 1::2` | 在 60s 内轮询，回显包含 `0% packet loss` |
| 基线 | 等待就绪并检查 | DUTA：`ping ipv6 2::2` | 在 60s 内轮询，回显包含 `0% packet loss` |
| 触发 | 下发触发/恢复配置 | DUTA：`clear bgp ipv6 view test1 *` | 命令均被接受，设备进入下一观测状态 |
| 触发 | 下发触发/恢复配置 | DUTA：`clear bgp ipv6 view test2 *` | 命令均被接受，设备进入下一观测状态 |
| 观测 | 等待就绪并检查 | DUTA：`show bgp ipv6 neighbors 1::2` | 在 60s 内轮询，回显包含 `BGP state = Established` |
| 观测 | 等待就绪并检查 | DUTA：`show bgp ipv6 neighbors 2::2` | 在 60s 内轮询，回显包含 `BGP state = Established` |
| 触发 | 下发触发/恢复配置 | DUTB：`router bgp 100 view test1；address-family ipv6；redistribute connected` | 命令均被接受，设备进入下一观测状态 |
| 观测 | 等待就绪并检查 | DUTA：`show bgp ipv6 view test1` | 在 30s 内轮询，回显包含 `i1::/64` |
| 观测 | 等待就绪并检查 | DUTA：`show bgp ipv6 view test1` | 在 30s 内轮询，回显包含 `i2::/64` |
| 观测 | 等待就绪并检查 | DUTA：`show bgp ipv6 view test2` | 在 30s 内轮询，回显不包含 `i1::/64` |
| 观测 | 等待就绪并检查 | DUTA：`show bgp ipv6 view test2` | 在 30s 内轮询，回显不包含 `i2::/64` |
| 触发 | 下发触发/恢复配置 | DUTB：`router bgp 200 view test2；address-family ipv6；redistribute connected` | 命令均被接受，设备进入下一观测状态 |
| 观测 | 等待就绪并检查 | DUTA：`show bgp ipv6 view test1` | 在 30s 内轮询，回显包含 `i1::/64` |
| 观测 | 等待就绪并检查 | DUTA：`show bgp ipv6 view test1` | 在 30s 内轮询，回显包含 `i2::/64` |
| 观测 | 等待就绪并检查 | DUTA：`show bgp ipv6 view test2` | 在 30s 内轮询，回显包含 `i1::/64` |
| 观测 | 等待就绪并检查 | DUTA：`show bgp ipv6 view test2` | 在 30s 内轮询，回显包含 `i2::/64` |
| 触发 | 下发触发/恢复配置 | DUTB：`router bgp 100 view test1；address-family ipv6；no redistribute connected` | 命令均被接受，设备进入下一观测状态 |
| 观测 | 等待就绪并检查 | DUTA：`show bgp ipv6 view test1` | 在 30s 内轮询，回显不包含 `i1::/64` |
| 观测 | 等待就绪并检查 | DUTA：`show bgp ipv6 view test1` | 在 30s 内轮询，回显不包含 `i2::/64` |
| 观测 | 等待就绪并检查 | DUTA：`show bgp ipv6 view test2` | 在 30s 内轮询，回显包含 `i1::/64` |
| 观测 | 等待就绪并检查 | DUTA：`show bgp ipv6 view test2` | 在 30s 内轮询，回显包含 `i2::/64` |
| 触发 | 下发触发/恢复配置 | DUTB：`router bgp 200 view test2；address-family ipv6；no redistribute connected` | 命令均被接受，设备进入下一观测状态 |
| 观测 | 等待就绪并检查 | DUTA：`show bgp ipv6 view test1` | 在 30s 内轮询，回显不包含 `i1::/64` |
| 观测 | 等待就绪并检查 | DUTA：`show bgp ipv6 view test1` | 在 30s 内轮询，回显不包含 `i2::/64` |
| 观测 | 等待就绪并检查 | DUTA：`show bgp ipv6 view test2` | 在 30s 内轮询，回显不包含 `i1::/64` |
| 观测 | 等待就绪并检查 | DUTA：`show bgp ipv6 view test2` | 在 30s 内轮询，回显不包含 `i2::/64` |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无本用例残留配置 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | DUTA：`show interface PortA` | 回显包含 `Interface current state: UP` |
| 协议状态面 | DUTA：`show interface PortB` | 回显包含 `Interface current state: UP` |
| 转发面 | DUTA：`ping ipv6 1::2` | 在 60s 内轮询，回显包含 `0% packet loss` |
| 转发面 | DUTA：`ping ipv6 2::2` | 在 60s 内轮询，回显包含 `0% packet loss` |
| 协议状态面 | DUTA：`show bgp ipv6 neighbors 1::2` | 在 60s 内轮询，回显包含 `BGP state = Established` |
| 协议状态面 | DUTA：`show bgp ipv6 neighbors 2::2` | 在 60s 内轮询，回显包含 `BGP state = Established` |
| 协议状态面 | DUTA：`show bgp ipv6 view test1` | 在 30s 内轮询，回显包含 `i1::/64` |
| 协议状态面 | DUTA：`show bgp ipv6 view test1` | 在 30s 内轮询，回显包含 `i2::/64` |
| 协议状态面 | DUTA：`show bgp ipv6 view test2` | 在 30s 内轮询，回显不包含 `i1::/64` |
| 协议状态面 | DUTA：`show bgp ipv6 view test2` | 在 30s 内轮询，回显不包含 `i2::/64` |
| 协议状态面 | DUTA：`show bgp ipv6 view test2` | 在 30s 内轮询，回显包含 `i1::/64` |
| 协议状态面 | DUTA：`show bgp ipv6 view test2` | 在 30s 内轮询，回显包含 `i2::/64` |
| 协议状态面 | DUTA：`show bgp ipv6 view test1` | 在 30s 内轮询，回显不包含 `i1::/64` |
| 协议状态面 | DUTA：`show bgp ipv6 view test1` | 在 30s 内轮询，回显不包含 `i2::/64` |
| 表项面 | DUTA、DUTB：配置表项检查 | 4.1 中新增的配置对象已建立并写入设备运行配置/表项，无错误回显 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

DUTA：

```text
configure terminal
no router bgp 100 view test1
no router bgp 200 view test2
no ipv6 enable
no router-id
interface PortA
switchport
exit
interface PortB
switchport
exit
interface PortC
switchport
exit
```

DUTB：

```text
configure terminal
no router bgp 100 view test1
no router bgp 200 view test2
no ip route 100.100.100.0/24
no ipv6 enable
no router-id
interface PortA
switchport
exit
interface PortB
switchport
exit
interface PortD
switchport
exit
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
| 步骤：基线 / 等待就绪并检查 | 回显包含 `Interface current state: UP` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 回显包含 `Interface current state: UP` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `0% packet loss` |  |  |  |
| 步骤：基线 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `0% packet loss` |  |  |  |
| 步骤：触发 / 下发触发/恢复配置 | 命令均被接受，设备进入下一观测状态 |  |  |  |
| 步骤：触发 / 下发触发/恢复配置 | 命令均被接受，设备进入下一观测状态 |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `BGP state = Established` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 60s 内轮询，回显包含 `BGP state = Established` |  |  |  |
| 步骤：触发 / 下发触发/恢复配置 | 命令均被接受，设备进入下一观测状态 |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 30s 内轮询，回显包含 `i1::/64` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 30s 内轮询，回显包含 `i2::/64` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 30s 内轮询，回显不包含 `i1::/64` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 30s 内轮询，回显不包含 `i2::/64` |  |  |  |
| 步骤：触发 / 下发触发/恢复配置 | 命令均被接受，设备进入下一观测状态 |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 30s 内轮询，回显包含 `i1::/64` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 30s 内轮询，回显包含 `i2::/64` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 30s 内轮询，回显包含 `i1::/64` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 30s 内轮询，回显包含 `i2::/64` |  |  |  |
| 步骤：触发 / 下发触发/恢复配置 | 命令均被接受，设备进入下一观测状态 |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 30s 内轮询，回显不包含 `i1::/64` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 30s 内轮询，回显不包含 `i2::/64` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 30s 内轮询，回显包含 `i1::/64` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 30s 内轮询，回显包含 `i2::/64` |  |  |  |
| 步骤：触发 / 下发触发/恢复配置 | 命令均被接受，设备进入下一观测状态 |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 30s 内轮询，回显不包含 `i1::/64` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 30s 内轮询，回显不包含 `i2::/64` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 30s 内轮询，回显不包含 `i1::/64` |  |  |  |
| 步骤：观测 / 等待就绪并检查 | 在 30s 内轮询，回显不包含 `i2::/64` |  |  |  |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无本用例残留配置 |  |  |  |
| 观测：协议状态面 / DUTA：`show interface PortA` | 回显包含 `Interface current state: UP` |  |  |  |
| 观测：协议状态面 / DUTA：`show interface PortB` | 回显包含 `Interface current state: UP` |  |  |  |
| 观测：转发面 / DUTA：`ping ipv6 1::2` | 在 60s 内轮询，回显包含 `0% packet loss` |  |  |  |
| 观测：转发面 / DUTA：`ping ipv6 2::2` | 在 60s 内轮询，回显包含 `0% packet loss` |  |  |  |
| 观测：协议状态面 / DUTA：`show bgp ipv6 neighbors 1::2` | 在 60s 内轮询，回显包含 `BGP state = Established` |  |  |  |
| 观测：协议状态面 / DUTA：`show bgp ipv6 neighbors 2::2` | 在 60s 内轮询，回显包含 `BGP state = Established` |  |  |  |
| 观测：协议状态面 / DUTA：`show bgp ipv6 view test1` | 在 30s 内轮询，回显包含 `i1::/64` |  |  |  |
| 观测：协议状态面 / DUTA：`show bgp ipv6 view test1` | 在 30s 内轮询，回显包含 `i2::/64` |  |  |  |
| 观测：协议状态面 / DUTA：`show bgp ipv6 view test2` | 在 30s 内轮询，回显不包含 `i1::/64` |  |  |  |
| 观测：协议状态面 / DUTA：`show bgp ipv6 view test2` | 在 30s 内轮询，回显不包含 `i2::/64` |  |  |  |
| 观测：协议状态面 / DUTA：`show bgp ipv6 view test2` | 在 30s 内轮询，回显包含 `i1::/64` |  |  |  |
| 观测：协议状态面 / DUTA：`show bgp ipv6 view test2` | 在 30s 内轮询，回显包含 `i2::/64` |  |  |  |
| 观测：协议状态面 / DUTA：`show bgp ipv6 view test1` | 在 30s 内轮询，回显不包含 `i1::/64` |  |  |  |
| 观测：协议状态面 / DUTA：`show bgp ipv6 view test1` | 在 30s 内轮询，回显不包含 `i2::/64` |  |  |  |
| 观测：表项面 / DUTA、DUTB：配置表项检查 | 4.1 中新增的配置对象已建立并写入设备运行配置/表项，无错误回显 |  |  |  |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | 清理命令均执行成功，`show running-config` 回显中不含本用例新增配置对象（残留对象数 = 0） |  |  |  |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
