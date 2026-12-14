# IPFIX 对入接口流量采样并向 Collector 发送流记录

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：IPFIX 对入接口流量采样并向 Collector 发送流记录
- 所属特性 / 分组：`09-NETWORK_MANAGEMENT` / `10-ipfix`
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
ipfix recorder rec1
match ipv4 source address
match ipv4 destination address
match transport source-port
match transport destination-port
collect counter bytes
collect counter packets
exit
ipfix sampler smp1
ipfix exporter exp1
destination 10.0.2.10
source interface PortB
flow data timeout 1
template data timeout 1
event flow start
event flow end timeout
ipfix monitor mon1
recorder rec1
exporter exp1
interface PortA
no switchport
ip address 10.0.1.1/24
ipfix monitor input mon1 sampler smp1
interface PortB
ip address 10.0.2.1/24
arp 10.0.2.10 2.2.2
end
no arp 10.0.2.10
no ipfix monitor input
no ip address
switchport
no ipfix monitor mon1
no ipfix exporter exp1
no ipfix sampler smp1
no ipfix recorder rec1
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
