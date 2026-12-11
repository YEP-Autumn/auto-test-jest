# ARP Inspection 在非信任端口丢弃未绑定 ARP 请求

> 依据 `../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0010 | ARP Inspection 在非信任端口丢弃未绑定 ARP 请求 | `0010-SECURITY-ARP_INSPECTION_TRAFFIC.test.ts` | P1 / 功能 | 通过 |

## 1. 基本信息

- 用例编号：`0010`
- 用例标题：ARP Inspection 在非信任端口丢弃未绑定 ARP 请求
- 所属特性 / 分组：`07-SECURITY` / `12-arp_inspection`
- 级别 / 类型：P1 / 功能
- 关联功能点：`F-SEC-SECURITY_ARP_INSPECTION-0080`（07-SECURITY/12-arp_inspection）
- 关联脚本：`0010-SECURITY-ARP_INSPECTION_TRAFFIC.test.ts`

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

单设备流量用例：StreamPort.A 接 DUTA PortA，StreamPort.B 接 DUTA PortB；两端口先同属 VLAN 2 验证正向转发，再启用 ARP Inspection 验证丢弃。

## 3. 预置条件

- 设备可登录并进入全局配置模式。
- 相关接口、VLAN、协议进程、ACL 处于默认状态。
- 不保存配置，仅修改运行配置。

## 4. 测试步骤与预期结果

### 4.1 配置 / 操作

```text
configure terminal
vlan database
vlan 2
exit
interface PortA
switchport mode access
switchport access vlan 2
exit
interface PortB
switchport mode access
switchport access vlan 2
exit
arp access-list ACL_ARP_INSPECT
permit ip host 10.0.0.99 mac any
exit
ip arp inspection filter ACL_ARP_INSPECT vlan 2 static
ip arp inspection vlan 2
end
```

### 4.2 观测与预期

- 启用 ARP Inspection 前：测试 ARP 报文从 StreamPort.A 发往 StreamPort.B，正向 baseline 必须捕获到全部 10 个报文。
- 配置静态 ARP ACL 并启用 `ip arp inspection filter ... static` 后：同一条未绑定 ARP 报文再次发送，StreamPort.B 捕获数必须为 0。
- 若正向 baseline 不是 10，则判定失败，不能把“未抓到包”当作 ARP Inspection 丢弃。

### 4.3 判定标准

- 正向用例：命令被接受，查询/显示结果与预期一致。
- 负向用例：非法参数被设备拒绝，且不产生残留配置。
- 用例结束后按第 5 章清理现场。

## 5. 清理与恢复

脚本在 `CleanConfig` / `safeExec` 中删除本用例创建的配置；如异常中断，按 4.1 中的命令逐条 `no` 删除。

## 6. 备注

- 本用例为自有功能点体系中的场景，不绑定外部清单编号。
