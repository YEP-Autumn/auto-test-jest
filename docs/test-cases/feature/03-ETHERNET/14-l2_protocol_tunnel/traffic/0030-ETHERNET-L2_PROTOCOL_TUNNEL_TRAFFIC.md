# l2protocol stp tunnel 将带 VLAN 的 STP 报文封装为 tunnel-dmac 并从上行口发出

> 依据 `../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0030 | l2protocol stp tunnel 将带 VLAN 的 STP 报文封装为 tunnel-dmac 并从上行口发出 | `0030-ETHERNET-L2_PROTOCOL_TUNNEL_TRAFFIC.test.ts` | P1 / 功能 | 通过 |

## 1. 基本信息

- 用例编号：`0030`
- 用例标题：l2protocol stp tunnel 将带 VLAN 的 STP 报文封装为 tunnel-dmac 并从上行口发出
- 所属特性 / 分组：`03-ETHERNET` / `14-l2_protocol_tunnel`
- 级别 / 类型：P1 / 功能
- 关联功能点：`F-ETH-ETHERNET_L2_PROTOCOL_TUNNEL-0070`（03-ETHERNET/14-l2_protocol_tunnel）
- 关联脚本：`0030-ETHERNET-L2_PROTOCOL_TUNNEL_TRAFFIC.test.ts`

### 1.1 标准依据

| 标准 / 文档 | 条款 | 本用例验证的要求 |
| --- | --- | --- |
| 设备配置指导 | 对应特性章节 | 配置命令可执行、回显符合预期 |
| 设备命令参考 | 对应命令章节 | 参数校验、显示与删除行为正确 |

### 1.2 能力前提

| 项 | 要求 | 说明 |
| --- | --- | --- |
| 设备 profile | `default` | 特性在当前 profile 可用 |
| 端口形态 | 脚本使用的逻辑端口可用 | 端口能力不足时标记 Blocked |
| 软件版本 | 接受本用例命令 | 不支持时标记 Blocked |

## 2. 组网与拓扑

单设备 CLI 用例，无需额外拓扑；设备通过管理网或带内口登录。

## 3. 预置条件

- 设备可登录并进入全局配置模式。
- 相关接口、VLAN、协议进程、ACL 处于默认状态。
- 不保存配置，仅修改运行配置。

## 4. 测试步骤与预期结果

### 4.1 配置 / 操作

```text
configure terminal
no spanning-tree enable
vlan database
vlan 100
exit
ethernet evc evc1
dot1q mapped-vlan 100
l2protocol enable
l2protocol tunnel-dmac 0100.0ccd.cdd0
interface PortA
switchport mode trunk
switchport trunk allowed vlan add 100
l2protocol stp tunnel evc evc1
interface PortB
l2protocol uplink enable
end
no l2protocol stp
switchport trunk allowed vlan remove 100
switchport mode access
no l2protocol uplink enable
no l2protocol tunnel-dmac
no l2protocol enable
no ethernet evc evc1
no vlan 100
spanning-tree enable
```

### 4.2 观测与预期

命令输出匹配用例断言中的预期结果。

### 4.3 判定标准

- 正向用例：命令被接受，查询/显示结果与预期一致。
- 负向用例：非法参数被设备拒绝，且不产生残留配置。
- 用例结束后按第 5 章清理现场。

## 5. 清理与恢复

脚本在 `CleanConfig` / `safeExec` 中删除本用例创建的配置；如异常中断，按 4.1 中的命令逐条 `no` 删除。

## 6. 备注

- 本用例为自有功能点体系中的场景，不绑定外部清单编号。
