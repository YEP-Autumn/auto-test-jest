# BGP 多实例基础场景矩阵（不同 AS / 相同 AS / EBGP）

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：BGP 多实例基础场景矩阵（不同 AS / 相同 AS / EBGP）
- 所属特性 / 分组：`05-IP_ROUTE` / `07-bgp` / `01-bgp_multiple_instance`
- 级别：P1
- 类型：功能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default`；支持 BGP 多实例（多 view）配置 |
| 软件版本 | 支持本用例特性的软件版本，且接受 4.1 中全部命令 |
| License | 无 |
| 端口数量 | 两台 DUT 各至少 2 个三层接口（PortA、PortC） |
| 测试仪端口数量 | 无（本用例不使用测试仪） |

## 2. 组网与拓扑

```text
+--------+                   +--------+
|        |--PortA <=> PortA--|        |
|  DUTA  |                   |  DUTB  |
|        |--PortC <=> PortC--|        |
+--------+                   +--------+
```

| 设备 | 接口 | 对端设备 | 对端接口 |
| --- | --- | --- | --- |
| DUTA | PortA | DUTB | PortA |
| DUTA | PortC | DUTB | PortC |

本用例只使用 DUTA 与 DUTB 的 PortA、PortC 建立 BGP 邻居，不使用测试仪端口。

## 3. 预置条件

### 3.1 初始状态

- 初始状态：DUT 接口处于默认二层状态；DUTA 与 DUTB 的 PortA、PortC 通过第 2 章拓扑互连；VLAN、VRF、BGP 进程、静态路由和隧道为空；设备可通过管理网或带内口登录并进入全局配置模式。

## 4. 测试步骤与预期结果

### 4.1 配置

子用例矩阵如下：

| 子用例编号 | 场景 | DUTA view1 AS / remote-as | DUTA view2 AS / remote-as | DUTB view1 AS / remote-as | DUTB view2 AS / remote-as | 邻居等待超时 |
| --- | --- | --- | --- | --- | --- | --- |
| `0010.1` | 设备支持创建和删除多个BGP实例 | 100 / 100 | 200 / 200 | 100 / 100 | 200 / 200 | 30s |
| `0010.2` | 设备支持使用相同的AS号创建多个BGP实例 | 200 / 200 | 200 / 200 | 200 / 200 | 200 / 200 | 30s |
| `0010.3` | 测试BGP多实例支持建立EBGP | 100 / 1000 | 200 / 2000 | 1000 / 100 | 2000 / 200 | 60s |

以子用例 0010.1 为例，DUTA 与 DUTB 完整配置如下；子用例 0010.2、0010.3 的命令相同，仅将 `router bgp ... view` 的 AS 号与 `neighbor ... remote-as` 数值替换为 4.1 矩阵中对应取值：

DUTA：

```text
configure terminal
interface PortA
no switchport
ip address 1.1.1.1/24
exit
interface PortC
no switchport
ip address 2.2.2.1/24
exit
router bgp 100 view test1
neighbor 1.1.1.2 remote-as 100
exit
router bgp 200 view test2
neighbor 2.2.2.2 remote-as 200
end
```

DUTB：

```text
configure terminal
interface PortA
no switchport
ip address 1.1.1.2/24
exit
interface PortC
no switchport
ip address 2.2.2.2/24
exit
router bgp 100 view test1
neighbor 1.1.1.1 remote-as 100
exit
router bgp 200 view test2
neighbor 2.2.2.1 remote-as 200
end
```

### 4.2 执行步骤

| 阶段 | 动作 | 命令 / 触发方式 | 预期 |
| --- | --- | --- | --- |
| 基线 | 下发初始配置 | 按 4.1 对当前子用例配置 DUTA、DUTB 的接口与两个 BGP view | 所有配置命令均被接受，无错误回显 |
| 基线 | 确认接口就绪 | DUTA：`show interface PortA`、`show interface PortC`；DUTB：`show interface PortA`、`show interface PortC` | 四台设备接口均回显 `Interface current state: UP` |
| 触发 | 清除历史 BGP 邻居状态 | DUTA：`clear bgp view test1 *`、`clear bgp view test2 *` | 命令均被接受，触发邻居重新建立 |
| 观测 | 等待两个 view 邻居建立 | DUTA：`show ip bgp view test1 neighbors`、`show ip bgp view test2 neighbors` | 在子用例超时时间内两个 view 均回显 `BGP state = Established` |
| 清理 | 清理并检查残留 | 按第 5 章执行清理命令与清理后检查 | 清理命令均执行成功，无 BGP 实例和接口配置残留 |

### 4.4 观测与判定

| 观测面 | 命令 / 方法 | 判据 |
| --- | --- | --- |
| 协议状态面 | DUTA：`show ip bgp view test1 neighbors`、`show ip bgp view test2 neighbors` | 两个 view 的邻居状态均为 `BGP state = Established`（等待超时按 4.1 子用例矩阵：30s 或 60s） |
| 表项面 | DUTA：`show ip bgp view test1 neighbors`、`show ip bgp view test2 neighbors` | 两个 view 的邻居表分别包含对应邻居地址 `1.1.1.2`、`2.2.2.2` 且邻居状态为 Established |
| 协议状态面 | DUTA、DUTB：`show interface PortA`、`show interface PortC` | 接口状态均为 `Interface current state: UP`，配置命令均被接受且无错误回显 |
| 恢复 / 资源面 | 第 5 章清理后检查 | `show running-config` 不含两个 BGP view 及邻居配置，接口 PortA、PortC 恢复二层模式，残留对象数 = 0 |

判定规则：

- 4.2 执行步骤全部成功且 4.4 各观测面判据全部满足、清理无残留时，结论为 `Pass`。
- 任一必检项不满足或清理失败时，结论为 `Fail`。
- 环境、设备能力或测试仪不满足 1.1 最低要求时，结论为 `Blocked`，记录缺失项并在环境具备后补测。

## 5. 清理

各子用例清理时删除对应 AS 号的两个 BGP view，并把 PortA、PortC 恢复为二层接口。以子用例 0010.1 为例：

DUTA：

```text
configure terminal
interface PortA
switchport
exit
interface PortC
switchport
exit
no router bgp 100 view test1
no router bgp 200 view test2
end
```

DUTB：

```text
configure terminal
interface PortA
switchport
exit
interface PortC
switchport
exit
no router bgp 100 view test1
no router bgp 200 view test2
end
```

子用例 0010.2 按矩阵使用 AS 200 清理两个 view；子用例 0010.3 使用 DUTA AS 100/200、DUTB AS 1000/2000 清理。

清理后检查：

- 在 DUTA、DUTB 执行 `show running-config`，确认两个 BGP view、邻居配置及接口三层配置均已删除，残留对象数 = 0。

## 6. 执行与结果记录

- 结论：`Pass` / `Fail` / `Blocked`

逐项结果：

| 步骤 / 观测项 | 预期 | 实际 | 结论 | 证据 |
| --- | --- | --- | --- | --- |
| 步骤：基线 / 下发初始配置 | 所有配置命令均被接受，无错误回显 | | | |
| 步骤：基线 / 确认接口就绪 | 四台设备接口均回显 `Interface current state: UP` | | | |
| 步骤：触发 / 清除历史 BGP 邻居状态 | 命令均被接受，触发邻居重新建立 | | | |
| 步骤：观测 / 等待两个 view 邻居建立 | 在子用例超时时间内两个 view 均回显 `BGP state = Established` | | | |
| 步骤：清理 / 清理并检查残留 | 清理命令均执行成功，无 BGP 实例和接口配置残留 | | | |
| 观测：协议状态面 / DUTA：`show ip bgp view test1 neighbors`、`show ip bgp view test2 neighbors` | 两个 view 的邻居状态均为 `BGP state = Established`（等待超时按 4.1 子用例矩阵：30s 或 60s） | | | |
| 观测：表项面 / DUTA：`show ip bgp view test1 neighbors`、`show ip bgp view test2 neighbors` | 两个 view 的邻居表分别包含对应邻居地址 `1.1.1.2`、`2.2.2.2` 且邻居状态为 Established | | | |
| 观测：协议状态面 / DUTA、DUTB：`show interface PortA`、`show interface PortC` | 接口状态均为 `Interface current state: UP`，配置命令均被接受且无错误回显 | | | |
| 观测：恢复 / 资源面 / 第 5 章清理后检查 | `show running-config` 不含两个 BGP view 及邻居配置，接口 PortA、PortC 恢复二层模式，残留对象数 = 0 | | | |

子用例结果：

| 用例编号 | 结论 | 实际观测 | 证据 |
| --- | --- | --- | --- |
| `0010.1` | | | |
| `0010.2` | | | |
| `0010.3` | | | |

用例失败时保存回显、抓包文件和日志，并记录失败步骤。
