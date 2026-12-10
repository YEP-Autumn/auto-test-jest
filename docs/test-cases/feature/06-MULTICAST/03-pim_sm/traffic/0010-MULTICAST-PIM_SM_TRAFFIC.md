# PIM-SM 静态 RP 下组播流量跨设备经共享树转发到接收侧

> 依据 `../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0050 | PIM-SM 静态 RP 下组播流量跨设备经共享树转发到接收侧 | `0010-MULTICAST-PIM_SM_TRAFFIC.test.ts` | P1 / 功能 | 通过 |

## 1. 基本信息

- 用例编号：`0050`
- 用例标题：PIM-SM 静态 RP 下组播流量跨设备经共享树转发到接收侧
- 所属特性 / 分组：`06-MULTICAST` / `03-pim_sm`
- 级别 / 类型：P1 / 功能
- 关联功能点：`F-MUL-MULTICAST_PIM_SM-0050`（06-MULTICAST/03-pim_sm）
- 关联脚本：`0010-MULTICAST-PIM_SM_TRAFFIC.test.ts`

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
ip multicast-routing
ip pim rp-address 10.0.12.1
interface PortA
no switchport
ip address 10.0.12.1/24
ip pim sparse-mode
exit
interface PortB
shutdown
interface PortD
ip address 192.168.10.1/24
ip route 192.168.20.0/24 10.0.12.2
end
no ip route 192.168.20.0/24 10.0.12.2
no ip pim sparse-mode
no ip address
switchport
no shutdown
no ip pim rp-address 10.0.12.1
no ip multicast-routing
no ip route 192.168.10.0/24 10.0.12.1
no ip igmp static-group 239.1.1.1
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
