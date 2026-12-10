# VRRP 支持同一接口多个 VRID 会话并存

> 依据 `../../spec/test-case-template.md` 编写；本文档与脚本中的 `test()` 一一对应。

## 0. 用例清单

| 用例编号 | 用例标题 | 脚本 | 类型 | 结果 |
| --- | --- | --- | --- | --- |
| 0050 | 同一接口多个 VRID 会话并存 | `0050-RELIABILITY-VRRP_FUN.test.ts` | P1 / 功能 | 通过 |

## 1. 基本信息

- 用例编号：`0050`
- 用例标题：VRRP 支持同一接口多个 VRID 会话并存
- 所属特性 / 分组：`16-RELIABILITY` / `12-vrrp`
- 级别 / 类型：P1 / 功能
- 关联功能点：`F-REL-VRRP-02`（多 VRID 会话并存）
- 关联脚本：`0050-RELIABILITY-VRRP_FUN.test.ts`

### 1.1 标准依据

| 标准 / 文档 | 条款 | 本用例验证的要求 |
| --- | --- | --- |
| RFC 5798 / VRRP | 多 VRID | 同一接口可承载多个虚拟路由器 |
| 设备命令参考 | `router vrrp` / `show vrrp` | 多会话配置与显示 |

### 1.2 能力前提

| 项 | 要求 | 说明 |
| --- | --- | --- |
| 设备 profile | `default` | 支持 VRRP |
| 接口 | PortA 可配置 IPv4 地址 | 端口 down 时状态可能为 Initialize |

## 2. 组网与拓扑

单设备；PortA 配置 `10.10.10.1/24`，创建 VRID 5/6，虚拟地址分别为 `.105/.106`。

## 3. 预置条件

- PortA 为二层端口，测试时切换为路由口。
- 不存在 router vrrp 5/6。

## 4. 测试步骤与预期结果

### 4.1 配置

```text
configure terminal
interface PortA
no switchport
ip address 10.10.10.1/24
exit
router vrrp 5
virtual-ip 10.10.10.105
interface PortA
enable
exit
router vrrp 6
virtual-ip 10.10.10.106
interface PortA
enable
end
```

### 4.2 观测与预期

```text
show vrrp
```

预期：

```text
vrrp session count: 2
VRID <5>
 Virtual IP          : 10.10.10.105
VRID <6>
 Virtual IP          : 10.10.10.106
```

### 4.3 判定标准

- 会话计数为 2。
- 两个 VRID 的虚拟地址正确显示。
- 清理后 `show vrrp` 不再包含 VRID 5/6。

## 5. 清理与恢复

```text
configure terminal
router vrrp 5
disable
exit
router vrrp 6
disable
exit
no router vrrp 5
no router vrrp 6
interface PortA
no ip address
switchport
end
```

## 6. 备注

- 无对端时状态为 Backup/Initialize 属正常，本用例不校验 Master 选举。
