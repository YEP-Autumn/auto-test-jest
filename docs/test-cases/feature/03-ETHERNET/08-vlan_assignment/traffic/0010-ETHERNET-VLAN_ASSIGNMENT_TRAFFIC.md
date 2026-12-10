# IP 分类规则将匹配流量划分到指定 VLAN 并转发

> 依据 `../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0060 | IP 分类规则将匹配流量划分到指定 VLAN 并转发 | `0010-ETHERNET-VLAN_ASSIGNMENT_TRAFFIC.test.ts` | P1 / 功能 | 通过 |

## 1. 基本信息

- 用例编号：`0060`
- 用例标题：IP 分类规则将匹配流量划分到指定 VLAN 并转发
- 所属特性 / 分组：`03-ETHERNET` / `08-vlan_assignment`
- 级别 / 类型：P1 / 功能
- 关联功能点：`F-ETH-ETHERNET_VLAN_ASSIGNMENT-0060`（03-ETHERNET/08-vlan_assignment）
- 关联脚本：`0010-ETHERNET-VLAN_ASSIGNMENT_TRAFFIC.test.ts`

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
vlan database
vlan 6
vlan 100
exit
vlan classifier rule 1 ip 10.1.1.1 vlan 100
vlan classifier group 1 add rule 1
interface PortA
switchport mode access
switchport access vlan 6
switchport access allowed vlan add 100
vlan classifier activate 1 based ip
vlan classifier default-action drop
interface PortB
switchport mode trunk
switchport trunk allowed vlan add 100
end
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
