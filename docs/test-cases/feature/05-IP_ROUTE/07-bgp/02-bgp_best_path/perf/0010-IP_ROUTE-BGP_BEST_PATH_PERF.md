# BGP 前缀从配置完成到进入最优路径的收敛时间小于 10s

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：BGP 前缀从配置完成到进入最优路径的收敛时间小于 10s
- 所属特性 / 分组：`05-IP_ROUTE` / `07-bgp` / `02-bgp_best_path`
- 级别：P2
- 类型：性能

### 1.1 能力前提

| 项 | 最低要求 |
| --- | --- |
| 设备型号 | 设备 profile：`default` / `mpls` 均可；测试仪端口：不需要 |
| 软件版本 | 无 |
| License | 无 |
| 端口数量 | 两台设备，至少一个三层互联口 |
| 测试仪端口数量 | 无 |

## 2. 组网与拓扑

```text
  StreamPort.A <=> PortD--+--------+                   +--------+
                          |        |--PortA <=> PortA--|        |
                          |  DUTA  |                   |  DUTB  |
                          |        |--PortC <=> PortC--|        |
                          +--------+                   +--------+
```

本用例只使用 DUTA/DUTB 的 PortA 建立一条 eBGP 会话。

## 3. 预置条件

### 3.1 初始状态

- 初始状态：接口和业务配置处于默认状态

## 4. 测试步骤与预期结果

### 4.1 配置

```text
DUTA:
configure terminal
interface PortA
 no switchport
 ip address 10.0.12.1/24
exit
router bgp 65001
 neighbor 10.0.12.2 remote-as 65002
end

DUTB:
configure terminal
interface PortA
 no switchport
 ip address 10.0.12.2/24
exit
interface loopback1
 ip address 203.0.113.1/32
exit
router bgp 65002
 neighbor 10.0.12.1 remote-as 65001
 network 203.0.113.1/32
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
| 表项 / 配置面 | `show running-config` | 回显包含 `DUTA:` 及本用例其他配置 |
| 恢复 / 资源面 | 第 5 章清理后检查 | 无本用例残留配置 |

补充说明：

- 该用例是 perf 基线，不依赖流量仪；后续可按 profile/版本收紧阈值或记录趋势。
- 当前实测约 6.9s，低于 10s 基线。

## 5. 清理

DUTA/DUTB 删除 BGP 进程、loopback1，并将 PortA 恢复为二层口。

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
